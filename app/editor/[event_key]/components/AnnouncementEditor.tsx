"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, type FieldValues, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from "react-image-crop";
import { toast } from "sonner";
import { Trash2, X, Upload, Camera, Check, ChevronRight, Save } from "lucide-react";
import { usePreviewDraft } from "../PreviewDraftContext";
import { useSaveEventSection } from "../../../../hooks/useEvents";
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";
import { RadioGroup, RadioGroupItem } from "../../../../components/ui/radio-group";
import { resolveMediaUrl } from "../../../../utils/media";
import { getCroppedImg } from "../../../../utils/imageUtils";
import { getThemeEditorSections, getThemeEditorMedia } from "../../../../utils/editor/editor-resolver";
import { createDynamicEditorSchema, zodErrorsToValidationIssues } from "../../validation";
import type { AnnouncementImageKey, EditorSection } from "../../../../utils/editor/editor-schema";
import { cn } from "../../../../utils/utils";
import { LabelForm } from "../../../../components/ui/LabelForm";
import EditorHeader from "./EditorHeader";
import { getAccessToken } from "../../../../lib/api/apiClient";
import { Textarea } from "../../../../components/ui/textarea";
import type { EditorEntryMode } from "../EditorPanel";
import type { ZodType } from "zod";

/* ---------------- HELPERS ---------------- */

type JsonRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is JsonRecord => typeof value === "object" && value !== null && !Array.isArray(value);
const setNestedValue = (obj: unknown, path: string, value: unknown): JsonRecord => {
  const keys = path.split(".").filter(Boolean);
  if (keys.length === 0) {
    return isRecord(obj) ? { ...obj } : {};
  }
  const source = isRecord(obj) ? obj : {};
  const result: JsonRecord = { ...source };
  let current = result;
  let sourceNode: JsonRecord = source;
  keys.slice(0, -1).forEach((key) => {
    const sourceChild = isRecord(sourceNode[key]) ? sourceNode[key] : {};
    const nextNode: JsonRecord = { ...sourceChild };
    current[key] = nextNode;
    current = nextNode;
    sourceNode = sourceChild;
  });
  current[keys[keys.length - 1]] = value;
  return result;
};

type AnnouncementMediaItem = {
  file_url?: string;
  temp_url?: string;
  temp_id?: string;
  media_type: "image";
  description?: string;
  _deleted?: boolean;
};
type AnnouncementMedia = Partial<Record<AnnouncementImageKey, AnnouncementMediaItem>>;
type Announcement = FieldValues & {
  bride?: { name?: string; details?: string };
  groom?: { name?: string; details?: string };
  couple?: {
    displayOrder?: "bride-first" | "groom-first";
    nameTransform?: "none" | "capitalize" | "uppercase";
    [key: string]: unknown;
  };
  openingLine?: string;
  invitationMessage?: string;
  title?: string;
  media?: AnnouncementMedia;
  [key: string]: unknown;
};
interface AnnouncementEditorProps {
  onCancel: () => void;
  onNext: () => void;
  eventKey: string;
  isLastSection?: boolean;
  entryMode?: EditorEntryMode;
}

export default function AnnouncementEditor({
  onCancel,
  onNext,
  eventKey,
  isLastSection = false,
  entryMode = "direct",
}: AnnouncementEditorProps) {
  const { draft, updateSection, refreshEvent, setSaveStatus, setIssueCount, setValidationIssues, resetDraft } = usePreviewDraft();
  const eventId = draft?.invite?.id;

  const mutation = useSaveEventSection(eventKey, eventId ?? 0);
  const { isPending, mutate } = mutation;

  // Derived Values
  const themeKey = draft?.invite?.invite_key ?? "aura";
  const announcement: Announcement = draft?.announcement ?? {};
  const announcementMedia: AnnouncementMedia = announcement?.media ?? {};

  // Dynamic Rule Resolution
  const mediaRules = useMemo(() => getThemeEditorMedia(themeKey, "announcement"), [themeKey]);
  const fieldRules = useMemo<EditorSection[]>(() => getThemeEditorSections(themeKey, "announcement"), [themeKey]);

  // Image Cropping States
  const [activeKey, setActiveKey] = useState<AnnouncementImageKey | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>({
    unit: "%",
    x: 15,
    y: 15,
    width: 70,
    height: 70,
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeImage) URL.revokeObjectURL(activeImage);
    };
  }, [activeImage]);

  const activeRule = useMemo(() => {
    if (!activeKey) return null;
    return mediaRules.find((r) => r.key === activeKey) ?? null;
  }, [activeKey, mediaRules]);

  // Handlers
  const handleDynamicFieldChange = useCallback(
    (keyPath: string, value: string) => {
      updateSection("announcement", setNestedValue(announcement, keyPath, value));
    },
    [announcement, updateSection],
  );

  const onPickFile = useCallback((key: AnnouncementImageKey, file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files allowed");
      return;
    }

    const url = URL.createObjectURL(file);
    setActiveKey(key);
    setActiveImage(url);
  }, []);

  const handleUploadCropped = useCallback(async () => {
    if (!activeKey || !activeImage || !activeRule || !imgRef.current) {
      toast.error("Please select an image first");
      return;
    }

    try {
      const cropToUse: PixelCrop =
        completedCrop ??
        (() => {
          const img = imgRef.current!;
          return {
            unit: "px",
            x: (crop.x / 100) * img.width,
            y: (crop.y / 100) * img.height,
            width: (crop.width / 100) * img.width,
            height: (crop.height / 100) * img.height,
          } as PixelCrop;
        })();

      const croppedFile = await getCroppedImg(imgRef.current, cropToUse, {
        format: "image/webp",
        quality: 0.85,
        maxWidth: activeRule.width,
      });

      const tempUrl = URL.createObjectURL(croppedFile);
      const tempId = crypto.randomUUID();

      const formData = new FormData();
      formData.append("image", croppedFile);

      const token = getAccessToken();

      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/gallery/upload`, {
        method: "POST",
        credentials: "include",
        headers: {
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
        body: formData,
      });

      if (!res.ok) {
        let message = "Upload failed";
        try {
          const body = await res.json();
          message = body?.message || body?.error || message;
        } catch {
          // Fallback if endpoint does not return JSON
        }

        URL.revokeObjectURL(tempUrl);
        toast.error(message);
        return;
      }

      const body = (await res.json()) as { filename?: string };

      if (!body.filename) {
        URL.revokeObjectURL(tempUrl);
        toast.error("Upload failed: server did not return a filename");
        return;
      }

      updateSection("announcement", {
        ...announcement,
        media: {
          ...announcementMedia,
          [activeKey]: {
            ...(announcementMedia[activeKey] ?? {}),
            temp_id: tempId,
            temp_url: tempUrl,
            file_url: body.filename,
            media_type: "image",
            description: announcementMedia[activeKey]?.description ?? "",
            _deleted: false,
          },
        },
      });

      toast.success(`${activeRule.label} updated`);
      URL.revokeObjectURL(activeImage);
      setActiveKey(null);
      setActiveImage(null);
      setCompletedCrop(null);
    } catch (error) {
      console.error("Announcement image upload failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload image. Please try again.");
    }
  }, [activeImage, activeKey, activeRule, announcement, announcementMedia, completedCrop, crop, updateSection]);

  const removeAnnouncementImage = useCallback(
    (key: AnnouncementImageKey) => {
      const nextMedia = { ...announcementMedia };
      if (!nextMedia[key]) return;

      nextMedia[key] = {
        ...nextMedia[key],
        _deleted: true,
        file_url: undefined,
        temp_url: undefined,
      };

      updateSection("announcement", {
        ...announcement,
        media: nextMedia,
      });
    },
    [announcement, announcementMedia, updateSection],
  );

  /* ---------------- VALIDATION ---------------- */

  const announcementSchema = useMemo(() => createDynamicEditorSchema(fieldRules) as ZodType<Announcement>, [fieldRules]);

  const {
    control,
    handleSubmit: submitWithZod,
    reset,
    formState: { isDirty },
  } = useForm<Announcement>({
    resolver: zodResolver(announcementSchema as any) as Resolver<Announcement>,
    defaultValues: {},
    mode: "onSubmit",
  });

  /**
   * `draft.announcement` is loaded asynchronously.
   *
   * React Hook Form only uses `defaultValues` during the initial mount,
   * so passing `announcement` directly there leaves the controllers empty
   * when the draft arrives later.
   *
   * Reset only while the form is clean. Once the user starts editing,
   * updates coming from PreviewDraftContext must not wipe their changes.
   */
  useEffect(() => {
    if (!isDirty) {
      reset(announcement);
    }
  }, [announcement, isDirty, reset]);
  const handleValidatedSubmit = useCallback(
    (values: Announcement) => {
      if (isPending) return;
      if (!eventId) {
        setSaveStatus("error");
        toast.error("Event ID is missing. Please reload the invitation.");
        return;
      }
      setIssueCount(0);
      setValidationIssues([]);
      setSaveStatus("saving");
      const finalMedia: Partial<Record<AnnouncementImageKey, AnnouncementMediaItem | null>> = {};
      mediaRules.forEach((rule) => {
        const item = announcementMedia[rule.key];
        if (item?._deleted) {
          finalMedia[rule.key] = null;
          return;
        }
        if (item?.file_url) {
          finalMedia[rule.key] = {
            file_url: item.file_url,
            media_type: "image",
            ...(item.description?.trim() ? { description: item.description.trim() } : {}),
          };
        }
      });
      mutate(
        {
          path: "announcement",
          stage: "announcement",
          data: {
            ...announcement,
            ...values,
            media: finalMedia,
          },
        },
        {
          onSuccess: async () => {
            try {
              await refreshEvent(eventKey);
              setIssueCount(0);
              setValidationIssues([]);
              setSaveStatus("saved");
              onNext();
            } catch (error) {
              console.error("Failed to refresh announcement:", error);
              setSaveStatus("error");
              toast.error("Saved successfully, but failed to refresh the editor.");
            }
          },
          onError: (error: unknown) => {
            console.error("Announcement save failed:", error);
            setSaveStatus("error");
            const message =
              error instanceof Error
                ? error.message
                : isRecord(error) && typeof error.message === "string"
                  ? error.message
                  : "Failed to save announcement. Please try again.";
            toast.error(message);
          },
        },
      );
    },
    [
      announcement,
      announcementMedia,
      eventId,
      eventKey,
      mediaRules,
      isPending,
      mutate,
      onNext,
      refreshEvent,
      setIssueCount,
      setSaveStatus,
      setValidationIssues,
    ],
  );

  const handleSubmitInvalid = useCallback(
    (errors: unknown) => {
      const issues = zodErrorsToValidationIssues(errors);
      setIssueCount(issues.length);
      setValidationIssues(issues);
      setSaveStatus("validation");
    },
    [setIssueCount, setSaveStatus, setValidationIssues],
  );

  const handleSubmit = submitWithZod(handleValidatedSubmit, handleSubmitInvalid);

  const onHandleBack = () => {
    resetDraft();
    onCancel();
  };

  console.log("fieldRules", fieldRules, draft.announcement);

  return (
    <div className="animate-in fade-in flex h-full flex-col rounded-xl bg-white duration-500 md:rounded-none">
      <EditorHeader title="Announcement" handleBack={onHandleBack} />
      <form onSubmit={handleSubmit}>
        <div className="h-[calc(calc(55dvh-96px))] overflow-auto p-5 md:h-[calc(100dvh-125px)] md:min-h-[calc(100dvh-125px)] md:rounded-none [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-[2px] [&::-webkit-scrollbar-thumb]:rounded-[10px] [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:rounded-[10px] [&::-webkit-scrollbar-track]:bg-slate-100">
          <section>
            <div className="grid grid-cols-1 gap-4">
              {fieldRules.map((section) => (
                <div key={section.key} className="grid grid-cols-1 gap-4">
                  {section.fields.map((field) => {
                    if (field.type === "group" || field.type === "repeater") return null;

                    return (
                      <Controller
                        key={field.key}
                        name={field.key as keyof Announcement & string}
                        control={control}
                        render={({ field: formField, fieldState }) => {
                          const value = String(formField.value ?? "");

                          return (
                            <div className="flex flex-col gap-1">
                              <LabelForm>{field.label}</LabelForm>

                              {field.type === "textarea" ? (
                                <Textarea
                                  value={value}
                                  placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`}
                                  rows={3}
                                  onChange={(event) => {
                                    const nextValue = event.target.value;
                                    formField.onChange(nextValue);
                                    handleDynamicFieldChange(field.key, nextValue);
                                  }}
                                />
                              ) : field.type === "radio" && field.options ? (
                                <RadioGroup
                                  value={value}
                                  onValueChange={(nextValue) => {
                                    formField.onChange(nextValue);
                                    handleDynamicFieldChange(field.key, nextValue);
                                  }}
                                  className="h-[42px] gap-4"
                                >
                                  {field.options.map((option) => (
                                    <div key={option.value} className="flex items-center gap-2">
                                      <RadioGroupItem
                                        value={String(option.value)}
                                        id={`${section.key}-${field.key}-${String(option.value)}`}
                                      />

                                      <label
                                        htmlFor={`${section.key}-${field.key}-${String(option.value)}`}
                                        className="cursor-pointer text-xs font-medium text-[var(--text-primary)]"
                                      >
                                        {option.label}
                                      </label>
                                    </div>
                                  ))}
                                </RadioGroup>
                              ) : (
                                <Input
                                  type={
                                    (field.type as string) === "number" ? "number" : (field.type as string) === "date" ? "date" : "text"
                                  }
                                  value={value}
                                  placeholder={field.placeholder ?? `e.g. ${field.label}`}
                                  onChange={(event) => {
                                    const nextValue = event.target.value;
                                    formField.onChange(nextValue);
                                    handleDynamicFieldChange(field.key, nextValue);
                                  }}
                                />
                              )}

                              {fieldState.error?.message && (
                                <p className="text-[10px] leading-4 text-red-500">{fieldState.error.message}</p>
                              )}
                            </div>
                          );
                        }}
                      />
                    );
                  })}
                </div>
              ))}

              {activeImage && activeRule ? (
                <div
                  className="animate-in fade-in fixed top-0 right-0 bottom-0 z-[999] flex w-[350px] overflow-hidden rounded-l-2xl border-l border-slate-100 bg-white shadow-2xl md:top-[115px]"
                  style={{ marginBottom: "0" }}
                >
                  <div className="flex w-full flex-col justify-between">
                    <div className="flex items-center justify-between border-b border-slate-50 bg-slate-50/50 px-4 py-3">
                      <span className="text-[10px] font-bold tracking-wider text-slate-900 uppercase">Crop {activeRule.label}</span>
                      <span className="font-mono text-[10px] font-semibold text-slate-400">
                        {activeRule.width} × {activeRule.height}
                      </span>
                    </div>

                    <div className="relative flex flex-1 items-center justify-center bg-slate-50 px-2 py-4">
                      <div className="flex max-h-[calc(100vh-220px)] w-full justify-center overflow-hidden rounded-lg bg-slate-50 p-1">
                        <ReactCrop
                          crop={crop}
                          onChange={(c) => setCrop(c)}
                          onComplete={(c) => setCompletedCrop(c as PixelCrop)}
                          aspect={activeRule.aspectRatio}
                          keepSelection
                        >
                          <img
                            ref={imgRef}
                            src={activeImage}
                            alt={`Crop ${activeRule.label}`}
                            className="rounded-md"
                            style={{
                              width: "auto",
                              height: "auto",
                              maxHeight: "calc(100dvh - 260px)",
                              display: "block",
                            }}
                            onLoad={(e) => {
                              const { width, height } = e.currentTarget;
                              const initialCrop = centerCrop(
                                makeAspectCrop({ unit: "%", width: 100 }, activeRule.aspectRatio, width, height),
                                width,
                                height,
                              );
                              setCrop(initialCrop);
                              const px: PixelCrop = {
                                unit: "px",
                                x: (initialCrop.x / 100) * width,
                                y: (initialCrop.y / 100) * height,
                                width: (initialCrop.width / 100) * width,
                                height: (initialCrop.height / 100) * height,
                              };
                              setCompletedCrop(px);
                            }}
                          />
                        </ReactCrop>
                      </div>
                    </div>

                    <div className="flex h-14 items-center justify-end gap-2 border-t border-slate-50 bg-white px-4">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-md text-xs font-semibold text-slate-400 hover:bg-slate-50 hover:text-slate-900"
                        onClick={() => {
                          setActiveKey(null);
                          setActiveImage(null);
                          setCrop({ unit: "%", x: 0, y: 0, width: 100, height: 100 });
                          setCompletedCrop(null);
                        }}
                      >
                        <X size={14} className="opacity-70" />
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 rounded-md bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
                        onClick={handleUploadCropped}
                      >
                        <Check size={14} />
                        Apply Crop
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {mediaRules.map((rule) => {
                    const item = announcementMedia?.[rule.key];
                    const previewUrl = item?._deleted ? null : item?.temp_url || (item?.file_url ? resolveMediaUrl(item.file_url) : null);

                    return (
                      <div key={rule.key} className="grid grid-cols-1 gap-4">
                        <div className="group flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <LabelForm>{rule.label}</LabelForm>
                            {previewUrl && (
                              <button
                                type="button"
                                onClick={() => removeAnnouncementImage(rule.key)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-red-500 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                          {rule.description && <p className="text-[10px] leading-4 text-slate-400">{rule.description}</p>}

                          {previewUrl ? (
                            <div className="relative overflow-hidden rounded-xl border border-slate-100 transition-all">
                              <img
                                src={previewUrl}
                                alt={rule.label}
                                className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
                                style={{ aspectRatio: rule.aspectRatio }}
                              />
                              <label className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center bg-black/40 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
                                <Upload className="mb-1.5 h-4 w-4 text-white" />
                                <span className="text-[10px] font-semibold tracking-wide text-white uppercase">Replace Image</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) onPickFile(rule.key, f);
                                    e.currentTarget.value = "";
                                  }}
                                />
                              </label>
                            </div>
                          ) : (
                            <label
                              className={cn(
                                "group flex max-h-[250px] w-full cursor-pointer flex-col items-center justify-center",
                                "rounded-sm border border-dashed border-[var(--border-slightly-darker)]",
                                "bg-white transition-all duration-200",
                                "hover:border-[var(--border-strong)] hover:bg-[rgba(117,64,79,0.03)]",
                              )}
                              style={{ aspectRatio: rule.aspectRatio }}
                            >
                              <div
                                className={cn(
                                  "mb-2.5 flex h-10 w-10 items-center justify-center",
                                  "rounded-full border border-[var(--border-light)] bg-white",
                                  "text-[var(--text-muted)] transition-colors",
                                  "group-hover:border-[var(--border-strong)] group-hover:text-[var(--border-strong)]",
                                )}
                              >
                                <Camera size={18} strokeWidth={1.2} />
                              </div>

                              <span className="text-[10px] leading-4 font-medium text-[var(--text-primary)]">Upload {rule.label}</span>

                              <span className="mt-0.5 text-[10px] leading-4 text-[var(--text-muted)]">
                                Ideal: {rule.width} × {rule.height}
                              </span>

                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) onPickFile(rule.key, f);
                                  e.currentTarget.value = "";
                                }}
                              />
                            </label>
                          )}
                        </div>
                        {rule.descriptionKey && (
                          <div className="flex flex-col gap-1">
                            <LabelForm>
                              {rule.descriptionLabel ?? "Image Description"}
                              {rule.descriptionRequired && <span className="ml-0.5 text-red-500">*</span>}
                            </LabelForm>
                            <Textarea
                              value={item?.description ?? ""}
                              placeholder={rule.descriptionPlaceholder ?? "Describe this photograph..."}
                              rows={3}
                              onChange={(e) => {
                                const value = e.target.value;
                                updateSection("announcement", {
                                  ...announcement,
                                  media: {
                                    ...announcementMedia,
                                    [rule.key]: {
                                      ...(announcementMedia[rule.key] ?? { media_type: "image" }),
                                      description: value,
                                    },
                                  },
                                });
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </section>
        </div>
        <div className="relative flex h-[50px] items-center justify-end gap-3 border-t border-slate-100 bg-white px-5 py-2">
          <button
            type="submit"
            disabled={isPending}
            className="font-regular inline-flex h-full min-h-[34px] w-auto cursor-pointer items-center justify-between gap-1 rounded-md bg-slate-800 pr-3 pl-4 text-xs text-white/90 transition-all hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Saving..." : entryMode === "direct" ? "Save" : isLastSection ? "Finish" : "Save & Next"}
            {entryMode === "direct" || isLastSection ? <Save strokeWidth={1.5} size={14} /> : <ChevronRight strokeWidth={1.5} size={14} />}
          </button>
        </div>
      </form>
    </div>
  );
}
