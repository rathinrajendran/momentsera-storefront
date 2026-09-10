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

const getNestedValue = (obj: unknown, path: string): any =>
  path
    .split(".")
    .filter(Boolean)
    .reduce((value: any, key: string) => value?.[key], obj);

const isRecord = (value: unknown): value is Record<string, any> => typeof value === "object" && value !== null && !Array.isArray(value);

const isFilled = (value: unknown): boolean => {
  if (value === null || value === undefined) return false;

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value === "boolean") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (isRecord(value)) {
    return Object.keys(value).length > 0;
  }

  return false;
};

const toArray = (value: unknown): any[] => {
  if (Array.isArray(value)) return value;

  if (isRecord(value)) {
    return Object.values(value);
  }

  return [];
};

type CompletionTarget = {
  key: string;
  kind: "value" | "media";
};

/**
 * Theme-driven fields are recursive because a theme can define:
 *
 * section
 *   ├── field
 *   ├── group
 *   │    └── field
 *   └── repeater
 *        └── field × N items
 *
 * Groups are structural and do not contribute a point of their own.
 * Repeaters are evaluated against the actual array/object in the draft,
 * so adding/removing dynamic items automatically changes the denominator.
 */
const collectThemeTargets = (nodes: any[], source: unknown, parentPath = ""): CompletionTarget[] => {
  const targets: CompletionTarget[] = [];

  for (const node of nodes ?? []) {
    if (!node) continue;

    if (node.type === "group") {
      targets.push(...collectThemeTargets(node.fields ?? [], source, parentPath));
      continue;
    }

    if (node.type === "repeater") {
      const repeaterPath = node.key ?? parentPath;
      const items = toArray(getNestedValue(source, repeaterPath));

      if (items.length === 0) {
        /*
         * An empty repeater still represents an editable content block.
         * Use one virtual item so a repeater-only page reports 0%, rather
         * than incorrectly becoming a 100% "no fields" page.
         */
        for (const field of node.fields ?? []) {
          if (field?.type === "group" || field?.type === "repeater") continue;

          const relativeKey =
            typeof field?.key === "string" && field.key.startsWith(`${repeaterPath}.`)
              ? field.key.slice(repeaterPath.length + 1)
              : field?.key;

          if (relativeKey) {
            targets.push({
              key: `${repeaterPath}.0.${relativeKey}`,
              kind: field.type === "image" ? "media" : "value",
            });
          }
        }

        continue;
      }

      items.forEach((item, index) => {
        for (const field of node.fields ?? []) {
          if (!field) continue;

          if (field.type === "group") {
            /*
             * Repeater groups are resolved relative to the current item.
             * Their child field keys are normally absolute semantic paths;
             * support both forms without duplicating the repeater path.
             */
            for (const child of field.fields ?? []) {
              if (!child?.key) continue;

              const childKey = child.key.startsWith(`${repeaterPath}.`) ? child.key : `${repeaterPath}.${index}.${child.key}`;

              targets.push({
                key: childKey,
                kind: child.type === "image" ? "media" : "value",
              });
            }

            continue;
          }

          if (field.type === "repeater") {
            /*
             * Nested repeaters are uncommon, but recurse so the completion
             * engine remains data-driven rather than page-specific.
             */
            const nestedPath = `${repeaterPath}.${index}.${field.key}`;
            const nestedItems = toArray(getNestedValue(source, nestedPath));

            if (nestedItems.length === 0) {
              for (const nestedField of field.fields ?? []) {
                if (!nestedField?.key) continue;
                targets.push({
                  key: `${nestedPath}.0.${nestedField.key}`,
                  kind: nestedField.type === "image" ? "media" : "value",
                });
              }
            } else {
              for (let nestedIndex = 0; nestedIndex < nestedItems.length; nestedIndex++) {
                for (const nestedField of field.fields ?? []) {
                  if (!nestedField?.key) continue;
                  targets.push({
                    key: `${nestedPath}.${nestedIndex}.${nestedField.key}`,
                    kind: nestedField.type === "image" ? "media" : "value",
                  });
                }
              }
            }

            continue;
          }

          if (!field.key) continue;

          const key = field.key.startsWith(`${repeaterPath}.`) ? field.key : `${repeaterPath}.${index}.${field.key}`;

          targets.push({
            key,
            kind: field.type === "image" ? "media" : "value",
          });
        }
      });

      continue;
    }

    if (node.key && node.type !== "section") {
      targets.push({
        key: node.key,
        kind: node.type === "image" ? "media" : "value",
      });
    }
  }

  return targets;
};

const completionFromTargets = (source: unknown, targets: CompletionTarget[]): SectionCompletion => {
  if (targets.length === 0) {
    return {
      percentage: 0,
      completed: 0,
      total: 0,
    };
  }

  const uniqueTargets = Array.from(new Map(targets.map((target) => [`${target.kind}:${target.key}`, target])).values());

  const completed = uniqueTargets.filter((target) => {
    const value = getNestedValue(source, target.key);

    if (target.kind === "media") {
      return !!value?.file_url && !value?._deleted;
    }

    return isFilled(value);
  }).length;

  return {
    percentage: Math.round((completed / uniqueTargets.length) * 100),
    completed,
    total: uniqueTargets.length,
  };
};

const completionFromPaths = (source: unknown, paths: string[]): SectionCompletion => {
  return completionFromTargets(
    source,
    paths.map((key) => ({ key, kind: "value" })),
  );
};

/**
 * Completion pages are editor section IDs, not API field names.
 * Keep these aliases here so the UI IDs remain stable while the underlying
 * draft shape can use names such as `motion` and `ourStory`.
 */
const STATIC_COMPLETION_PATHS: Record<string, string[]> = {
  music: ["music", "background_audio", "audio_player_variant", "loop_music", "fade_in", "fade_out", "volume_level"],
  color: [
    "theme_mode",
    "primary",
    "secondary",
    "text_primary",
    "text_secondary",
    "accent",
    "background_type",
    "background_image",
    "background_overlay_opacity",
    "background_position",
    "background_size",
    "background_repeat",
  ],
  font: [
    "heading_font",
    "accent_font",
    "body_font",
    "heading_font_size",
    "accent_font_size",
    "body_font_size",
    "heading_font_weight",
    "accent_font_weight",
    "body_font_weight",
    "heading_letter_spacing",
    "accent_letter_spacing",
    "body_letter_spacing",
    "heading_line_height",
    "accent_line_height",
    "body_line_height",
    "heading_text_transform",
    "accent_text_transform",
    "body_text_transform",
  ],
  shape: ["border_radius", "border_width", "border_style", "shadow", "image_shape"],
  motionSection: [
    "animations",
    "animation_style",
    "animation_entry",
    "scroll_behavior",
    "animation_speed",
    "animation_duration",
    "animation_delay",
    "animation_loop",
  ],
  sharing: ["shareMessage", "includeCoupleNames", "includeEventDate", "includeVenue", "includeEventTime"],
  settings: [
    "expiry_type",
    "custom_expiry_date",
    "language",
    "date_format",
    "time_format",
    "timezone",
    "track_visitor_analytics",
    "track_button_analytics",
    "show_calendar",
    "track_views",
    "site_designed_by",
  ],
};

const getSectionSource = (draft: Draft, sectionId: string): unknown => {
  if (sectionId === "privacy") {
    // PrivacyEditor persists its data into settings.
    return draft.settings;
  }

  if (sectionId === "motionSection") {
    return draft.motion;
  }

  return draft[sectionId as keyof Draft];
};

const getArraySectionCompletion = (value: unknown, itemFields: string[], isItemMeaningful?: (item: any) => boolean): SectionCompletion => {
  const items = toArray(value);

  /*
   * Dynamic repeaters are based on their actual items. Empty arrays are
   * genuinely 0%, rather than "complete because there are no fields".
   */
  if (items.length === 0) {
    return {
      percentage: 0,
      completed: 0,
      total: itemFields.length,
    };
  }

  const total = items.length * itemFields.length;
  const completed = items.reduce((count, item) => {
    if (isItemMeaningful && !isItemMeaningful(item)) {
      return count;
    }

    return count + itemFields.filter((field) => isFilled(item?.[field])).length;
  }, 0);

  return {
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    completed,
    total,
  };
};

const getScheduleCompletion = (draft: Draft): SectionCompletion => {
  return getArraySectionCompletion(draft.schedule, [
    "title",
    "date",
    "startTime",
    "endDate",
    "endTime",
    "locationName",
    "locationAddress",
    "locationUrl",
    "note",
  ]);
};

const getOurStoryCompletion = (draft: Draft): SectionCompletion => {
  return getArraySectionCompletion(draft.ourStory, ["title", "date", "description", "imageUrl"]);
};

const getTimelineCompletion = (draft: Draft): SectionCompletion => {
  return getArraySectionCompletion(draft.timeline, ["title", "date", "description", "imageUrl"]);
};

const getDressCodeCompletion = (draft: Draft): SectionCompletion => {
  const items = toArray(draft.dressCode);

  if (items.length === 0) {
    return {
      percentage: 0,
      completed: 0,
      total: 1,
    };
  }

  const total = items.length * 3;
  const completed = items.reduce((count, item) => {
    const title = isFilled(item?.title);
    const description = isFilled(item?.description);

    /*
     * The editor seeds ["#FFFFFF"] as a UI fallback. Do not treat that
     * placeholder as user content. Any real palette selection counts.
     */
    const colors = Array.isArray(item?.hexColors)
      ? item.hexColors.filter((color: unknown) => typeof color === "string" && color.trim().length > 0 && color.toUpperCase() !== "#FFFFFF")
      : [];

    return count + Number(title) + Number(description) + Number(colors.length > 0);
  }, 0);

  return {
    percentage: Math.round((completed / total) * 100),
    completed,
    total,
  };
};

const getGalleryCompletion = (draft: Draft): SectionCompletion => {
  const items = toArray((draft.gallery as any)?.items).filter((item) => !item?._deleted && !!(item?.file_url || item?.temp_url));

  /*
   * GalleryEditor allows 3 images for draft invitations and 10 otherwise.
   * The denominator therefore follows the actual editor limit.
   */
  const maxImages = draft?.invite?.status === "draft" ? 3 : 10;
  const completed = Math.min(items.length, maxImages);

  return {
    percentage: maxImages > 0 ? Math.round((completed / maxImages) * 100) : 0,
    completed,
    total: maxImages,
  };
};

const getWishesCompletion = (draft: Draft): SectionCompletion => {
  const wishes = draft.wishes ?? {};
  const selectedTypes = Array.isArray(wishes.types) ? wishes.types : [];

  const targets: CompletionTarget[] = [
    { key: "title", kind: "value" },
    { key: "types", kind: "value" },
  ];

  for (const type of selectedTypes) {
    targets.push({
      key: `limits.${type}`,
      kind: "value",
    });
  }

  return completionFromTargets(wishes, targets);
};

const getRSVPCompletion = (draft: Draft): SectionCompletion => {
  const rsvp = draft.rsvp ?? {};

  const targets: CompletionTarget[] = [
    { key: "rsvp_deadline", kind: "value" },
    { key: "allow_plus_one", kind: "value" },
    { key: "collect_dietary", kind: "value" },
    { key: "collect_meal_preference", kind: "value" },
    { key: "custom_rsvp_note", kind: "value" },
  ];

  if (rsvp.allow_plus_one) {
    targets.push({ key: "max_plus_ones", kind: "value" });
  }

  const customQuestions = Array.isArray(rsvp.custom_questions) ? rsvp.custom_questions : [];

  for (let index = 0; index < customQuestions.length; index++) {
    targets.push(
      { key: `custom_questions.${index}.label`, kind: "value" },
      { key: `custom_questions.${index}.type`, kind: "value" },
      { key: `custom_questions.${index}.required`, kind: "value" },
    );
  }

  return completionFromTargets(rsvp, targets);
};

const getPrivacyCompletion = (draft: Draft): SectionCompletion => {
  const settings = draft.settings ?? {};
  const targets: CompletionTarget[] = [
    { key: "privacy", kind: "value" },
    { key: "allowSectionProtection", kind: "value" },
  ];

  if (settings.privacy === "protected") {
    targets.push({ key: "password", kind: "value" });
  }

  /*
   * section_visibility is dynamic: only persisted visibility records are
   * counted, and each record contributes its actual configuration fields.
   */
  const visibility = Array.isArray(settings.section_visibility) ? settings.section_visibility : [];

  for (let index = 0; index < visibility.length; index++) {
    targets.push(
      { key: `section_visibility.${index}.id`, kind: "value" },
      { key: `section_visibility.${index}.visibility`, kind: "value" },
    );

    const item = visibility[index];

    if (item?.visibility === "protected") {
      targets.push(
        { key: `section_visibility.${index}.password`, kind: "value" },
        { key: `section_visibility.${index}.hint`, kind: "value" },
      );
    }
  }

  return completionFromTargets(settings, targets);
};

const getPrintCompletion = (draft: Draft): SectionCompletion => {
  const print = draft.print;

  /*
   * PrintEditor was not part of the supplied editor set, so do not invent
   * field names. If print data exists, report it as configured; otherwise 0%.
   */
  return isFilled(print) ? { percentage: 100, completed: 1, total: 1 } : { percentage: 0, completed: 0, total: 1 };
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

    /*
     * 1. Theme-driven content.
     *
     * Announcement is intentionally resolved from the active invitation
     * theme. Different themes can expose different fields, groups, repeaters
     * and media slots, so there is no hard-coded Announcement field list.
     */
    const announcementRules = getThemeEditorSections(themeKey, "announcement" as any);
    const announcementTargets = collectThemeTargets(
      announcementRules.flatMap((section: any) => section.fields ?? []),
      draft.announcement,
    );

    const announcementMedia = getThemeEditorMedia(themeKey, "announcement" as any) ?? [];

    const mediaTargets: CompletionTarget[] = Array.from(
      new Map<string, CompletionTarget>(
        announcementMedia.map((media: any) => [
          media.key,
          {
            key: `media.${media.key}`,
            kind: "media" as const,
          },
        ]),
      ).values(),
    );

    result.announcement = completionFromTargets(draft.announcement, [...announcementTargets, ...mediaTargets]);

    /*
     * 2. Dynamic editor pages.
     *
     * These pages use actual repeater counts/items rather than treating an
     * array itself as one field.
     */
    result.schedule = getScheduleCompletion(draft);
    result.ourStory = getOurStoryCompletion(draft);
    result.timeline = getTimelineCompletion(draft);
    result.dressCode = getDressCodeCompletion(draft);
    result.gallery = getGalleryCompletion(draft);
    result.wishes = getWishesCompletion(draft);
    result.rsvp = getRSVPCompletion(draft);
    result.privacy = getPrivacyCompletion(draft);

    /*
     * 3. Fixed editor pages.
     *
     * These are based on the fields actually rendered by the supplied
     * editors, while the pages above remain data-driven.
     */
    for (const [sectionId, paths] of Object.entries(STATIC_COMPLETION_PATHS)) {
      const source = getSectionSource(draft, sectionId);

      /*
       * Color's background image is conditional. If the background is solid,
       * the image field is not an active editable requirement.
       */
      if (sectionId === "color") {
        const activePaths = paths.filter((path) => path !== "background_image" || getNestedValue(source, "background_type") === "image");

        result[sectionId] = completionFromPaths(source, activePaths);
        continue;
      }

      /*
       * Settings custom expiry date is only active when a custom expiry is
       * selected. Otherwise it should not reduce completion.
       */
      if (sectionId === "settings") {
        const activePaths =
          getNestedValue(source, "expiry_type") === "custom" ? paths : paths.filter((path) => path !== "custom_expiry_date");

        result[sectionId] = completionFromPaths(source, activePaths);
        continue;
      }

      result[sectionId] = completionFromPaths(source, paths);
    }

    result.print = getPrintCompletion(draft);

    /*
     * Keep the completion keys aligned with EditorLayout / EditorPanel.
     * `motionSection` is the UI section id; the actual draft key is `motion`.
     */
    if (!result.motionSection) {
      result.motionSection = completionFromPaths(draft.motion, STATIC_COMPLETION_PATHS.motionSection);
    }

    return result;
  }, [draft, themeKey]);

  const overallCompletion = useMemo(() => {
    /*
     * Only count sections that actually exist in the editor navigation.
     * This prevents an undefined/legacy section from silently contributing
     * 0% to the global progress.
     */
    const editorSectionIds = new Set([
      "announcement",
      "gallery",
      "wishes",
      "music",
      "schedule",
      "timeline",
      "dressCode",
      "rsvp",
      "color",
      "font",
      "shape",
      "motionSection",
      "sharing",
      "privacy",
      "print",
      "settings",
    ]);

    const values: SectionCompletion[] = Object.entries(completion)
      .filter(([sectionId]) => editorSectionIds.has(sectionId))
      .map(([, item]) => item as SectionCompletion);

    if (!values.length) return 0;

    const configured = values.filter((item) => item.total > 0);
    if (!configured.length) return 0;

    return Math.round(configured.reduce((sum, item) => sum + item.percentage, 0) / configured.length);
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
