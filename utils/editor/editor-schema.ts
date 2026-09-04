export type EditorPage =
  | "announcement"
  | "wedding-details"
  | "story"
  | "functions"
  | "gallery"
  | "dress-code"
  | "music"
  | "wishes"
  | "rsvp";

export type EditorFieldType =
  | "text"
  | "textarea"
  | "radio"
  | "date"
  | "time"
  | "image"
  | "image-list"
  | "audio"
  | "color-list";

export type EditorOption = {
  label: string;
  value: string;
};

export type EditorField = {
  /** Stable semantic id. Never use the UI label as an id. */
  id: string;

  /**
   * Dot-path relative to the current editor page root.
   *
   * Announcement examples:
   *   groom.name
   *   bride.name
   *   couple.displayOrder
   *   openingLine
   *   invitationMessage
   */
  key: string;

  type: EditorFieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
  options?: EditorOption[];
};

export type EditorGroup = {
  key: string;
  label: string;
  type: "group";
  fields: EditorField[];
};

export type EditorRepeater = {
  key: string;
  label: string;
  type: "repeater";
  itemLabel?: string;
  fields: EditorField[];
};

export type EditorMediaKey = string;
export type AnnouncementImageKey = EditorMediaKey;

export type EditorMediaRule = {
  key: EditorMediaKey;
  type: "image";
  label: string;
  description?: string;
  descriptionKey?: string;
  descriptionLabel?: string;
  descriptionPlaceholder?: string;
  descriptionRequired?: boolean;
  required?: boolean;
  width: number;
  height: number;
  aspectRatio: number;
};

export type EditorSection = {
  key: string;
  label: string;
  type: "section";
  editorPage: EditorPage;
  fields: (EditorField | EditorGroup | EditorRepeater)[];
  media?: EditorMediaRule[];
};

export type ThemeEditorConfig = Partial<Record<EditorPage, EditorSection[]>>;
export type ThemeEditorRegistry = Record<string, ThemeEditorConfig>;

export function field(
  id: string,
  key: string,
  type: EditorFieldType,
  options: Omit<EditorField, "id" | "key" | "type">,
): EditorField {
  return { id, key, type, ...options };
}

export function section(
  key: string,
  label: string,
  page: EditorPage,
  fields: (EditorField | EditorGroup | EditorRepeater)[],
  options: { media?: EditorMediaRule[] } = {},
): EditorSection {
  return {
    key,
    label,
    type: "section",
    editorPage: page,
    fields,
    ...(options.media ? { media: options.media } : {}),
  };
}

export function group(key: string, label: string, fields: EditorField[]): EditorGroup {
  return { key, label, type: "group", fields };
}

export function repeater(
  key: string,
  label: string,
  fields: EditorField[],
  itemLabel?: string,
): EditorRepeater {
  return { key, label, type: "repeater", itemLabel, fields };
}

export function media(
  key: EditorMediaKey,
  options: Omit<EditorMediaRule, "key">,
): EditorMediaRule {
  return { key, ...options };
}
