import { section, media, type EditorPage, type EditorSection, type ThemeEditorRegistry } from "./editor-schema";
import { FIELDS, customizeField } from "./field-catalog";

/**
 * Theme configuration is the editor projection of the current invitation data.
 * The DB remains the source of persisted content.
 */
export const THEME_EDITOR_CONFIG: ThemeEditorRegistry = {
  aura: {
    announcement: [
      section("couple", "Couple", "announcement", [
        FIELDS.groomName(),
        FIELDS.brideName(),
      ]),
      section("hero", "Hero", "announcement", [
        customizeField(FIELDS.invitationMessage, {
          label: "Invitation Message",
          placeholder: "Write your wedding invitation...",
        }),
      ]),
    ],
  },

  luna: {
    announcement: [
      section("couple", "Couple", "announcement", [
        FIELDS.brideName(),
        FIELDS.groomName(),
        customizeField(FIELDS.openingLine, {
          label: "Family Invitation Label",
        }),
      ]),
      section("hero", "Hero", "announcement", [
        customizeField(FIELDS.invitationTitle, {
          label: "Wedding Title",
          placeholder: "The Wedding",
          required: true,
        }),
        customizeField(FIELDS.invitationMessage, {
          label: "Invitation Message",
        }),
      ]),
    ],
  },

  nuvo: {
    announcement: [
      section(
        "couple",
        "Couple",
        "announcement",
        [
          FIELDS.groomName(),
          FIELDS.brideName(),
          FIELDS.monogram(),
          FIELDS.openingLine(),
          FIELDS.coupleDisplayOrder(),
          FIELDS.invitationMessage(),
        ],
        {
          media: [
            media("main", {
              type: "image",
              label: "Couple Image",
              description: "Upload a portrait photograph of the couple for the Nuvo announcement.",
              descriptionKey: "media.main.description",
              descriptionLabel: "Image Description",
              descriptionPlaceholder: "Describe this photograph...",
              required: false,
              width: 480,
              height: 770,
              aspectRatio: 480 / 770,
            }),
          ],
        },
      ),
    ],
    "wedding-details": [
      section("wedding-details", "Wedding Details", "wedding-details", [
        customizeField(FIELDS.eventTitle, {
          label: "Event Title",
          placeholder: "Wedding Ceremony",
        }),
      ]),
    ],
  },

  sora: {
    announcement: [
      section(
        "couple",
        "Couple",
        "announcement",
        [
          FIELDS.groomName(),
          FIELDS.brideName(),
          customizeField(FIELDS.openingLine, { label: "Together With" }),
          FIELDS.coupleDisplayOrder(),
          customizeField(FIELDS.invitationMessage, { label: "Opening Message" }),
        ],
        {
          media: [
            media("main", {
              type: "image",
              label: "Couple Image",
              description: "Upload a portrait photograph of the couple for the Sora announcement.",
              descriptionKey: "media.main.description",
              descriptionLabel: "Image Description",
              descriptionPlaceholder: "Describe this photograph...",
              required: false,
              width: 480,
              height: 770,
              aspectRatio: 480 / 770,
            }),
            media("secondary", {
              type: "image",
              label: "Secondary Couple Image",
              description: "Upload a second portrait photograph of the couple for the Sora announcement.",
              descriptionKey: "media.secondary.description",
              descriptionLabel: "Image Description",
              descriptionPlaceholder: "Describe this photograph...",
              required: false,
              width: 480,
              height: 770,
              aspectRatio: 480 / 770,
            }),
          ],
        },
      ),
    ],
    "wedding-details": [
      section("wedding-details", "Wedding Details", "wedding-details", [
        customizeField(FIELDS.eventTitle, { label: "Event Title", placeholder: "Wedding Ceremony" }),
      ]),
    ],
  },

  mira: {
    announcement: [
      section("couple", "The Couple", "announcement", [
        customizeField(FIELDS.brideName, { label: "Bride", placeholder: "Enter her name" }),
        customizeField(FIELDS.groomName, { label: "Groom", placeholder: "Enter his name" }),
      ]),
      section("hero", "Invitation", "announcement", [
        customizeField(FIELDS.invitationTitle, {
          label: "Title of the Celebration",
          placeholder: "A celebration of love",
        }),
        customizeField(FIELDS.invitationMessage, { label: "Invitation" }),
      ]),
    ],
  },
};

export function getThemeEditorSections(themeKey: string, page: EditorPage): EditorSection[] {
  return THEME_EDITOR_CONFIG[themeKey]?.[page] ?? [];
}
