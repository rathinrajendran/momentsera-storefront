# Momentsera editor configuration

## Confirmed announcement DB shape

The current announcement data is:

```ts
{
  bride: {
    name: "Test 2",
  },
  couple: {
    nameTransform: "capitalize",
    displayOrder: "groom-first",
  },
  groom: {
    name: "Test 1",
  },
  invitationMessage: "We are getting married and would love to celebrate this new chapter with you.",
  openingLine: "Together with their families",
}
```

The paths are therefore:

| Editor field | DB path |
|---|---|
| Groom Name | `groom.name` |
| Bride Name | `bride.name` |
| Opening Line | `openingLine` |
| Display Order | `couple.displayOrder` |
| Name Style | `couple.nameTransform` |
| Opening Message | `invitationMessage` |

There is no `monogram` property in this DB shape, so the Nuvo announcement config does not render a Monogram field.

## Important React Hook Form behavior

`AnnouncementEditor` receives `draft.announcement` asynchronously. React Hook Form only reads `defaultValues` during initialization, so the editor uses `reset(announcement)` while the form is still clean. Once the user edits a field, context refreshes must not overwrite the user's input.

## Architecture

- `editor-schema.ts` — editor types and builders.
- `field-catalog.ts` — reusable semantic field definitions.
- `media-catalog.ts` — reusable media definitions.
- `theme-editor-config.ts` — theme-specific field/media selection.
- `editor-resolver.ts` — resolves sections and media.
- `AnnouncementEditor.tsx` — renders the resolved config against `draft.announcement`.

Field keys are relative to the current editor page. Do not prefix announcement fields with `announcement.`.
