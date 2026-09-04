import { z } from "zod";

/* ============================================================================
 * Types
 * ==========================================================================*/

/**
 * Field types supported by the dynamic editor schema builder.
 * "group" and "repeater" are structural-only (no schema is generated for
 * them or their sub-fields are expected to register their own leaf keys).
 */
// `(string & {})` keeps IDE autocomplete for the known values below while
// leaving the type structurally open, so callers' own field-type unions
// (e.g. an "image" type used for media fields elsewhere in the app) stay
// assignable to `DynamicEditorField` without a cast.
export type EditorFieldType =
  "text" | "textarea" | "url" | "email" | "number" | "date" | "radio" | "select" | "group" | "repeater" | (string & {});

export type DynamicFieldOption = {
  value: string | number;
  label?: string;
};

export type DynamicEditorField = {
  key: string;
  label: string;
  type?: EditorFieldType;
  placeholder?: string;
  options?: readonly DynamicFieldOption[];
};

export type DynamicEditorSection = {
  key?: string;
  fields?: readonly DynamicEditorField[];
};

export type EditorValidationIssue = {
  key: string;
  label: string;
};

type SchemaNode = {
  validator?: z.ZodType;
  children: Record<string, SchemaNode>;
};

type StringValidator = z.ZodType<string>;

/* ============================================================================
 * Field-level validators
 * ==========================================================================*/

const EMPTY_STRING = z.literal("");

/**
 * Wraps a string validator so that:
 *  - `null`/`undefined` are coerced to an empty string (fields start empty),
 *  - any other value is coerced to a string before validation runs,
 *  - an empty string always passes (fields are optional; only *entered*
 *    values are validated against their configured type).
 */
const optionalString = (validator: StringValidator = z.string()): StringValidator =>
  z.preprocess((value) => (value === null || value === undefined ? "" : String(value)), validator.or(EMPTY_STRING));

const getFieldLabel = (field: DynamicEditorField): string => field.label?.trim() || "This field";

const createOptionsValidator = (field: DynamicEditorField): StringValidator => {
  const label = getFieldLabel(field);
  const allowedValues = (field.options ?? []).map(({ value }) => String(value));

  if (allowedValues.length === 0) {
    return optionalString();
  }

  return optionalString(
    z.string().refine((value) => value === "" || allowedValues.includes(value), `Please select a valid ${label.toLowerCase()}`),
  );
};

/**
 * Builds a Zod validator for a single editor field based on its declared type.
 * Unknown/unhandled types fall back to a permissive optional string.
 */
export const createEditorFieldSchema = (field: DynamicEditorField): z.ZodType => {
  const label = getFieldLabel(field);

  switch (field.type) {
    case "url":
      return optionalString(z.string().url(`${label} must be a valid URL`));

    case "email":
      return optionalString(z.string().email(`${label} must be a valid email address`));

    case "number":
      return optionalString(
        z.string().refine((value) => value === "" || Number.isFinite(Number(value)), `${label} must be a valid number`),
      );

    case "date":
      return optionalString(
        z.string().refine((value) => value === "" || !Number.isNaN(new Date(value).getTime()), `${label} must be a valid date`),
      );

    case "radio":
    case "select":
      return createOptionsValidator(field);

    default:
      return optionalString();
  }
};

/* ============================================================================
 * Schema assembly (dot-path -> nested Zod object)
 * ==========================================================================*/

const setSchemaAtPath = (root: SchemaNode, path: string, validator: z.ZodType): void => {
  const keys = path.split(".").filter(Boolean);
  if (keys.length === 0) return;

  let node = root;

  keys.forEach((key, index) => {
    node.children[key] ??= { children: {} };
    node = node.children[key];

    if (index === keys.length - 1) {
      if (process.env.NODE_ENV !== "production" && Object.keys(node.children).length > 0) {
        // A field key collides with a parent path of another field (e.g. both
        // "address" and "address.city" were registered). The nested object
        // wins in `buildSchema`, silently dropping this leaf's validation —
        // flag it early so schema authors can rename one of the keys.
        console.warn(`[dynamic-schema] Field key "${path}" conflicts with a nested field path and will not be validated.`);
      }
      node.validator = validator;
    }
  });
};

const buildSchema = (node: SchemaNode): z.ZodType => {
  const shape: Record<string, z.ZodType> = {};

  Object.entries(node.children).forEach(([key, child]) => {
    shape[key] = Object.keys(child.children).length > 0 ? buildSchema(child) : (child.validator ?? z.unknown().optional());
  });

  return z.object(shape).passthrough();
};

/**
 * Creates a Zod schema compatible with React Hook Form's `FieldValues`.
 *
 * Fields are addressed by dot-separated `key` paths (e.g. `"bride.name"`),
 * which are assembled into a nested object schema. Empty fields are always
 * valid; entered values are validated according to their configured type.
 * `"group"` and `"repeater"` fields are skipped, since they represent
 * structure rather than a single value to validate — the resulting schema
 * uses `.passthrough()` so unmodeled keys (repeaters, nested arrays, etc.)
 * are not stripped or rejected.
 */
export const createDynamicEditorSchema = (sections: readonly DynamicEditorSection[]): z.ZodTypeAny => {
  const root: SchemaNode = { children: {} };

  sections.forEach((section) => {
    section.fields?.forEach((field) => {
      if (field.type === "group" || field.type === "repeater") return;
      setSchemaAtPath(root, field.key, createEditorFieldSchema(field));
    });
  });

  // Returned as `ZodTypeAny` rather than `z.ZodType<TFieldValues>`: the shape
  // is assembled dynamically from runtime field rules, so it can't carry a
  // precise static type anyway, and `ZodType<Output>`'s `Input` generic
  // differs between Zod v3 (defaults to `Output`) and v4 (defaults to
  // `unknown`) — pinning a specific arity here breaks one of the two majors.
  // `ZodTypeAny` is assignable to `zodResolver` under either version; type
  // the parsed *result* at the call site instead, e.g.
  // `useForm<Announcement>({ resolver: zodResolver(schema) })`.
  return buildSchema(root);
};

/* ============================================================================
 * React Hook Form error -> flat validation issue list
 * ==========================================================================*/

type ReactHookFormError = {
  message?: unknown;
  type?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const isFieldError = (value: unknown): value is ReactHookFormError => isRecord(value) && ("message" in value || "type" in value);

/**
 * Flattens a React Hook Form `FieldErrors` tree into a list of
 * `{ key, label }` issues, where `key` is the dot-path of the offending
 * field and `label` is its human-readable error message.
 */
export const zodErrorsToValidationIssues = (errors: unknown): EditorValidationIssue[] => {
  const issues: EditorValidationIssue[] = [];

  const visit = (value: unknown, path = ""): void => {
    if (!isRecord(value)) return;

    if (isFieldError(value) && typeof value.message === "string" && path) {
      issues.push({ key: path, label: value.message });
      return;
    }

    Object.entries(value).forEach(([key, child]) => {
      if (key === "ref" || key === "types") return;
      visit(child, path ? `${path}.${key}` : key);
    });
  };

  visit(errors);
  return issues;
};
