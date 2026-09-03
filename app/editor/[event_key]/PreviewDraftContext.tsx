"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { fetchEventByKey } from "../../../lib/api";
import { getThemeEditorMedia, getThemeEditorSections } from "../../../utils/editor/editor-resolver";

/* ---------------- TYPES ---------------- */

export type Draft = {
  invite: any;
  template: any;
  announcement: any;
  schedule?: any;
  ourStory: any;
  timeline: any;
  gallery: any;
  dressCode: any;
  wishes?: any;
  rsvp: any;
  music: any;
  color: any;
  font: any;
  shape: any;
  motion: any;
  privacy?: any;
  sharing?: any;
  print: any;
  settings: any;
  frontendUrl?: string;
};

/**
 * Global editor save state.
 *
 * saved:
 *    Current draft is synchronized with server.
 *
 * unsaved:
 *    User changed something locally.
 *
 * saving:
 *    Current editor is saving to the server.
 *
 * validation:
 *    Current editor has validation issues.
 *
 * error:
 *    Save request failed.
 */
export type SaveStatus = "saved" | "unsaved" | "saving" | "validation" | "error";

/**
 * Generic validation issue.
 *
 * Each editor can generate its own issues:
 *
 * AnnouncementEditor
 * ScheduleEditor
 * MotionEditor
 * GalleryEditor
 * etc.
 */
export type ValidationIssue = {
  key: string;
  label: string;
};

type DraftSection = keyof Draft;

export type SectionCompletion = {
  percentage: number;
  completed: number;
  total: number;
};

const COMPLETION_PAGES = [
  "announcement",
  "schedule",
  "ourStory",
  "timeline",
  "gallery",
  "dressCode",
  "wishes",
  "rsvp",
  "music",
  "settings",
  "privacy",
  "sharing",
  "print",
  "color",
  "font",
  "shape",
  "motionSection",
] as const;

const getNestedValue = (obj: any, path: string): any => path.split(".").reduce((value, key) => value?.[key], obj);

const isFilled = (value: any): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number" || typeof value === "boolean") return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return false;
};

/* ---------------- CONTEXT TYPE ---------------- */

type DraftContextType = {
  /* Draft */
  draft: Draft;

  /* UI state */
  showFooterDialog: boolean;
  isRefreshing: boolean;

  setShowFooterDialog: React.Dispatch<React.SetStateAction<boolean>>;

  /* Draft operations */
  updateSection: <K extends DraftSection>(section: K, patch: Partial<Draft[K]>) => void;

  replaceSection: <K extends DraftSection>(section: K, value: Draft[K]) => void;

  resetDraft: () => void;

  refreshDraft: (data: Draft) => void;

  refreshEvent: (eventKey: string) => Promise<void>;

  /* Global save state */
  saveStatus: SaveStatus;

  setSaveStatus: React.Dispatch<React.SetStateAction<SaveStatus>>;

  /* Validation */
  issueCount: number;

  setIssueCount: React.Dispatch<React.SetStateAction<number>>;

  validationIssues: ValidationIssue[];

  setValidationIssues: React.Dispatch<React.SetStateAction<ValidationIssue[]>>;

  completion: Record<string, SectionCompletion>;
  overallCompletion: number;
};

/* ---------------- CONTEXT ---------------- */

const DraftContext = createContext<DraftContextType | null>(null);

/* ---------------- PROVIDER ---------------- */

export function PreviewDraftProvider({ initialData, children }: { initialData: Draft; children: React.ReactNode }) {
  /*
   * Keep the existing frontend URL behavior.
   *
   * NEXT_PUBLIC_ is available to the client.
   */
  const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL ?? window.location.origin;

  const eventId = initialData?.invite?.id;

  /* ---------------- DRAFT STATE ---------------- */

  const [draft, setDraft] = useState<Draft>({
    ...initialData,
    frontendUrl,
  });

  /*
   * Last server-synchronized version.
   *
   * Used by resetDraft().
   */
  const [serverData, setServerData] = useState<Draft>({
    ...initialData,
    frontendUrl,
  });

  /* ---------------- UI STATE ---------------- */

  const [showFooterDialog, setShowFooterDialog] = useState(false);

  const [isRefreshing, startRefreshTransition] = useTransition();

  /* ---------------- SAVE STATE ---------------- */

  const [saveStatus, setSaveStatus] = useState<SaveStatus>(() => {
    if (typeof window === "undefined" || !eventId) return "saved";

    try {
      return localStorage.getItem(`invite-editor-dirty:${eventId}`) === "true" ? "unsaved" : "saved";
    } catch {
      return "saved";
    }
  });

  /* ---------------- VALIDATION STATE ---------------- */

  const [issueCount, setIssueCount] = useState(0);

  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);

  /* ---------------- UPDATE SECTION ---------------- */

  const updateSection = useCallback(
    <K extends DraftSection>(section: K, patch: Partial<Draft[K]>) => {
      setDraft((prev) => {
        const currentSection = prev[section];

        const nextSection = Array.isArray(patch)
          ? patch
          : {
              ...(typeof currentSection === "object" && currentSection !== null ? currentSection : {}),
              ...patch,
            };

        return {
          ...prev,
          [section]: nextSection,
        };
      });

      /*
       * Any editor changing its draft automatically
       * marks the editor as unsaved.
       *
       * This means all editors get the same behavior:
       *
       * AnnouncementEditor
       * ScheduleEditor
       * MotionEditor
       * GalleryEditor
       * RSVP
       * Color
       * Font
       * etc.
       */
      setSaveStatus("unsaved");

      if (typeof window !== "undefined" && eventId) {
        try {
          localStorage.setItem(`invite-editor-dirty:${eventId}`, "true");
        } catch {
          // Ignore storage failures. The in-memory save state still works.
        }
      }

      /*
       * The previous validation result is no longer
       * guaranteed to represent the current data.
       *
       * Validation will happen again when Next is clicked.
       */
      setIssueCount(0);
      setValidationIssues([]);
    },
    [eventId],
  );

  /* ---------------- REPLACE SECTION ---------------- */

  const replaceSection = useCallback(
    <K extends DraftSection>(section: K, value: Draft[K]) => {
      setDraft((prev) => ({
        ...prev,
        [section]: value,
      }));

      setSaveStatus("unsaved");

      if (typeof window !== "undefined" && eventId) {
        try {
          localStorage.setItem(`invite-editor-dirty:${eventId}`, "true");
        } catch {
          // Ignore storage failures. The in-memory save state still works.
        }
      }

      setIssueCount(0);
      setValidationIssues([]);
    },
    [eventId],
  );

  /* ---------------- RESET DRAFT ---------------- */

  const resetDraft = useCallback(() => {
    setDraft(serverData);

    setSaveStatus("saved");

    if (typeof window !== "undefined" && eventId) {
      try {
        localStorage.removeItem(`invite-editor-dirty:${eventId}`);
      } catch {
        // Ignore storage failures.
      }
    }

    setIssueCount(0);
    setValidationIssues([]);
  }, [serverData, eventId]);

  /* ---------------- REFRESH DRAFT ---------------- */

  const refreshDraft = useCallback(
    (data: Draft) => {
      const nextData: Draft = {
        ...data,
        frontendUrl,
      };

      /*
       * Both local and server copies now point
       * to the newly refreshed version.
       */
      setServerData(nextData);
      setDraft(nextData);

      setSaveStatus("saved");

      setIssueCount(0);
      setValidationIssues([]);
    },
    [frontendUrl],
  );

  /* ---------------- REFRESH EVENT ---------------- */

  const refreshEvent = useCallback(
    async (eventKey: string) => {
      try {
        const freshEvent = await fetchEventByKey(eventKey);

        if (!freshEvent) {
          return;
        }

        const nextData: Draft = {
          ...freshEvent,
          frontendUrl,
        };

        /*
         * Update React state inside a transition so
         * refreshing a large editor does not block UI.
         */
        startRefreshTransition(() => {
          setServerData(nextData);
          setDraft(nextData);
        });

        /*
         * The fetched event represents the latest
         * server state.
         */
        setSaveStatus("saved");

        setIssueCount(0);
        setValidationIssues([]);
      } catch (error) {
        console.error("Failed to refresh event draft:", error);

        /*
         * Do not automatically mark this as a save
         * error. Refresh failure and save failure are
         * different operations.
         *
         * Let the caller decide how to handle it.
         */
        throw error;
      }
    },
    [frontendUrl],
  );

  /* ---------------- COMPLETION ---------------- */

  const themeKey = draft?.invite?.invite_key ?? "aura";

  const completion = useMemo<Record<string, SectionCompletion>>(() => {
    const result: Record<string, SectionCompletion> = {};

    for (const page of COMPLETION_PAGES) {
      const rules = getThemeEditorSections(themeKey, page as any);
      const section = draft?.[page as keyof Draft];

      // Completion is based on ALL editable fields, not only required fields.
      // Empty fields are allowed and do not block Save / Save & Next.
      const completionFields = rules.flatMap((rule: any) =>
        (rule.fields ?? []).filter((field: any) => field.type !== "group" && field.type !== "repeater"),
      );

      // Media slots are also editable fields. Include their optional
      // descriptions as separate fields when the theme defines them.
      const mediaRules = getThemeEditorMedia(themeKey, page as any) ?? [];
      const mediaFields = mediaRules.flatMap((media: any) => {
        const fields = [
          {
            key: `media.${media.key}`,
            kind: "media",
          },
        ];

        if (media.descriptionKey) {
          fields.push({
            key: `media.${media.key}.description`,
            kind: "text",
          });
        }

        return fields;
      });

      const total = completionFields.length + mediaFields.length;
      const completed =
        completionFields.filter((field: any) => isFilled(getNestedValue(section, field.key))).length +
        mediaFields.filter((field: any) => {
          const value = getNestedValue(section, field.key);

          if (field.kind === "media") {
            return !!value?.file_url && !value?._deleted;
          }

          return isFilled(value);
        }).length;

      result[page] = {
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
        completed,
        total,
      };
    }

    // Gallery uses its actual image count. One image is treated as 10%
    // progress so an empty/new gallery does not appear completely inactive.
    const galleryItems = Array.isArray((draft.gallery as any)?.items)
      ? (draft.gallery as any).items.filter((item: any) => !item?._deleted && (item?.file_url || item?.temp_url))
      : [];
    if (galleryItems.length === 0) {
      result.gallery = { percentage: 10, completed: 0, total: 10 };
    } else {
      const galleryTotal = 10;
      const galleryCompleted = Math.min(galleryItems.length, galleryTotal);
      result.gallery = {
        percentage: Math.min(100, Math.max(10, Math.round((galleryCompleted / galleryTotal) * 100))),
        completed: galleryCompleted,
        total: galleryTotal,
      };
    }

    return result;
  }, [draft, themeKey]);

  const overallCompletion = useMemo(() => {
    const values = Object.values(completion);
    if (!values.length) return 0;
    return Math.round(values.reduce((sum, item) => sum + item.percentage, 0) / values.length);
  }, [completion]);

  /* ---------------- UNSAVED CHANGES WARNING ---------------- */

  useEffect(() => {
    if (saveStatus !== "unsaved") return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  /*
   * Once any editor reports a successful server sync, clear the persisted
   * dirty marker. This keeps the status consistent across all editors.
   * The initial persisted "unsaved" state is left untouched until a real
   * save/refresh cycle reports "saved".
   */
  useEffect(() => {
    if (saveStatus !== "saved" || !eventId || typeof window === "undefined") return;

    try {
      localStorage.removeItem(`invite-editor-dirty:${eventId}`);
    } catch {
      // Ignore storage failures.
    }
  }, [saveStatus, eventId]);

  /* ---------------- PROVIDER ---------------- */

  return (
    <DraftContext.Provider
      value={{
        /* Draft */
        draft,

        /* UI */
        showFooterDialog,
        isRefreshing,
        setShowFooterDialog,

        /* Draft operations */
        updateSection,
        replaceSection,
        resetDraft,
        refreshDraft,
        refreshEvent,

        /* Save state */
        saveStatus,
        setSaveStatus,

        /* Validation */
        issueCount,
        setIssueCount,
        validationIssues,
        setValidationIssues,

        /* Completion */
        completion,
        overallCompletion,
      }}
    >
      {children}
    </DraftContext.Provider>
  );
}

/* ---------------- HOOK ---------------- */

export function usePreviewDraft() {
  const context = useContext(DraftContext);

  if (!context) {
    throw new Error("usePreviewDraft must be used inside PreviewDraftProvider");
  }

  return context;
}
