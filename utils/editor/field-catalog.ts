import { field, type EditorField } from "./editor-schema";

/**
 * Shared semantic fields. Keys are relative to the current editor page.
 *
 * Current announcement DB shape:
 * {
 *   bride: { name },
 *   groom: { name },
 *   couple: { nameTransform, displayOrder },
 *   openingLine,
 *   invitationMessage
 * }
 */
export const FIELDS = {
  groomName: () =>
    field("groomName", "groom.name", "text", {
      label: "Groom Name",
      required: true,
      placeholder: "Enter groom name",
    }),

  brideName: () =>
    field("brideName", "bride.name", "text", {
      label: "Bride Name",
      required: true,
      placeholder: "Enter bride name",
    }),

  groomDetails: () =>
    field("groomDetails", "groom.details", "textarea", {
      label: "Groom Details",
      placeholder: "Enter groom details",
    }),

  brideDetails: () =>
    field("brideDetails", "bride.details", "textarea", {
      label: "Bride Details",
      placeholder: "Enter bride details",
    }),

  openingLine: () =>
    field("openingLine", "openingLine", "text", {
      label: "Opening Line",
      placeholder: "Together with their families",
    }),

  familyLabel: () =>
    field("familyLabel", "openingLine", "text", {
      label: "Family Invitation Label",
      placeholder: "Together with their families",
    }),

  monogram: () =>
    field("monogram", "monogram", "text", {
      label: "Couple Monogram",
      placeholder: "A & E",
    }),

  coupleDisplayOrder: () =>
    field("coupleDisplayOrder", "couple.displayOrder", "radio", {
      label: "Display Order",
      options: [
        { label: "Bride & Groom", value: "bride-first" },
        { label: "Groom & Bride", value: "groom-first" },
      ],
    }),

  nameTransform: () =>
    field("nameTransform", "couple.nameTransform", "radio", {
      label: "Name Style",
      options: [
        { label: "Capitalize", value: "capitalize" },
        { label: "Uppercase", value: "uppercase" },
        { label: "Lowercase", value: "lowercase" },
      ],
    }),

  invitationTitle: () =>
    field("invitationTitle", "title", "text", {
      label: "Invitation Title",
      placeholder: "We're getting married",
    }),

  invitationMessage: () =>
    field("invitationMessage", "invitationMessage", "textarea", {
      label: "Opening Message",
      placeholder: "We are getting married and would love to celebrate this new chapter with you.",
    }),

  eventTitle: () =>
    field("eventTitle", "primaryFunction.title", "text", {
      label: "Wedding Event",
      placeholder: "Wedding Ceremony",
    }),

  heroImage: () =>
    field("heroImage", "heroImage", "image", {
      label: "Hero Image",
    }),
} satisfies Record<string, () => EditorField>;

/**
 * Clone a semantic field and override UI or data-path properties for a
 * specific theme. The default semantic id remains stable, but key/id/type
 * may also be overridden when a theme genuinely uses a different schema.
 */
export function customizeField(
  create: () => EditorField,
  overrides: Partial<EditorField> = {},
): EditorField {
  return { ...create(), ...overrides };
}
