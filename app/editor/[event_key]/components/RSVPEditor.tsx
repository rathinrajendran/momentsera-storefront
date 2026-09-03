"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, ChevronLeft, ChevronRight, Save } from "lucide-react";
import { toast } from "sonner";
import { usePreviewDraft, ValidationIssue } from "../PreviewDraftContext";
import { useSaveEventSection } from "../../../../hooks/useEvents";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "../../../../components/ui/form";
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";
import { Switch } from "../../../../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { CustomDatePicker } from "../../../../components/ui/CustomDatePicker";
import { Textarea } from "../../../../components/ui/textarea";
import { LabelForm } from "../../../../components/ui/LabelForm";
import EditorHeader from "./EditorHeader";
import { EditorEntryMode } from "../EditorPanel";

/* -------------------------------------------------------------------------- */
/* DEFAULT QUESTIONS                                                         */
/* -------------------------------------------------------------------------- */

const DEFAULT_QUESTIONS = [
  {
    id: "guest-name",
    label: "Guest Name",
    type: "text" as const,
    required: true,
  },
  {
    id: "attendance",
    label: "Will you be attending?",
    type: "boolean" as const,
    required: true,
  },
  {
    id: "number-of-guests",
    label: "Number of Guests",
    type: "number" as const,
    required: true,
  },
];

/* -------------------------------------------------------------------------- */
/* SCHEMA                                                                     */
/* -------------------------------------------------------------------------- */

const customQuestionSchema = z.object({
  id: z.string(),

  label: z.string().trim().min(1, "Question is required"),

  type: z.enum(["text", "textarea", "boolean", "select", "number"]),

  required: z.boolean(),
});

const schema = z
  .object({
    rsvp_deadline: z.string().trim().min(1, "RSVP deadline is required"),

    allow_plus_one: z.boolean(),

    max_plus_ones: z
      .number()
      .int("Maximum additional guests must be a whole number")
      .min(1, "Maximum additional guests must be at least 1")
      .max(10, "Maximum additional guests cannot exceed 10")
      .optional(),

    collect_dietary: z.boolean(),

    collect_meal_preference: z.boolean(),

    custom_rsvp_note: z.string().optional(),

    custom_questions: z.array(customQuestionSchema),
  })
  .superRefine((data, ctx) => {
    if (data.allow_plus_one && data.max_plus_ones == null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["max_plus_ones"],
        message: "Maximum additional guests is required",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

/* -------------------------------------------------------------------------- */
/* COMPONENT                                                                  */
/* -------------------------------------------------------------------------- */

export default function RSVPEditor({
  onCancel,
  onPrev,
  onNext,
  eventKey,
  isLastSection = false,
  entryMode = "direct",
}: {
  onCancel: () => void;
  onPrev: () => void;
  onNext: () => void;
  eventKey: string;
  isLastSection?: boolean;
  entryMode?: EditorEntryMode;
}) {
  /* ------------------------------------------------------------------------ */
  /* HOOKS                                                                    */
  /* ------------------------------------------------------------------------ */

  const { draft, updateSection, resetDraft, refreshEvent, setSaveStatus, setIssueCount, setValidationIssues } = usePreviewDraft();

  const eventId = draft?.invite?.id;

  const mutation = useSaveEventSection(eventKey, eventId ?? 0);

  /* ------------------------------------------------------------------------ */
  /* DERIVED DATA                                                             */
  /* ------------------------------------------------------------------------ */

  const rsvpData: FormValues = {
    rsvp_deadline: draft?.rsvp?.rsvp_deadline ?? "",

    allow_plus_one: draft?.rsvp?.allow_plus_one ?? false,

    max_plus_ones: draft?.rsvp?.max_plus_ones ?? 1,

    collect_dietary: draft?.rsvp?.collect_dietary ?? false,

    collect_meal_preference: draft?.rsvp?.collect_meal_preference ?? false,

    custom_rsvp_note: draft?.rsvp?.custom_rsvp_note ?? "",

    custom_questions: draft?.rsvp?.custom_questions?.length ? draft.rsvp.custom_questions : DEFAULT_QUESTIONS,
  };

  /* ------------------------------------------------------------------------ */
  /* FORM                                                                     */
  /* ------------------------------------------------------------------------ */

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: rsvpData,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "custom_questions",
  });

  /* ------------------------------------------------------------------------ */
  /* CUSTOM VALIDATION                                                        */
  /* ------------------------------------------------------------------------ */

  const validateRSVP = (values: FormValues): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];

    /* RSVP deadline */

    if (!values.rsvp_deadline?.trim()) {
      issues.push({
        key: "rsvp_deadline",
        label: "RSVP deadline is required",
      });
    }

    /* Plus one */

    if (values.allow_plus_one) {
      if (values.max_plus_ones == null || Number.isNaN(values.max_plus_ones)) {
        issues.push({
          key: "max_plus_ones",
          label: "Maximum additional guests is required",
        });
      } else if (values.max_plus_ones < 1) {
        issues.push({
          key: "max_plus_ones",
          label: "Maximum additional guests must be at least 1",
        });
      } else if (values.max_plus_ones > 10) {
        issues.push({
          key: "max_plus_ones",
          label: "Maximum additional guests cannot exceed 10",
        });
      }
    }

    /* Custom questions */

    values.custom_questions.forEach((question, index) => {
      if (!question.label?.trim()) {
        issues.push({
          key: `custom_questions.${index}.label`,
          label: `Question ${index + 1} is required`,
        });
      }
    });

    return issues;
  };

  /* ------------------------------------------------------------------------ */
  /* INVALID FORM HANDLER                                                     */
  /* ------------------------------------------------------------------------ */

  const handleInvalid = () => {
    const issues: ValidationIssue[] = [];

    const errors = form.formState.errors;

    /* RSVP deadline */

    if (errors.rsvp_deadline) {
      issues.push({
        key: "rsvp_deadline",
        label: errors.rsvp_deadline.message ?? "RSVP deadline is required",
      });
    }

    /* Maximum plus ones */

    if (errors.max_plus_ones) {
      issues.push({
        key: "max_plus_ones",
        label: errors.max_plus_ones.message ?? "Maximum additional guests is invalid",
      });
    }

    /* Custom questions */

    if (Array.isArray(errors.custom_questions)) {
      errors.custom_questions.forEach((error, index) => {
        if (!error) return;

        const questionError = error as {
          label?: {
            message?: string;
          };
          type?: {
            message?: string;
          };
        };

        if (questionError.label) {
          issues.push({
            key: `custom_questions.${index}.label`,
            label: questionError.label.message ?? `Question ${index + 1} is required`,
          });
        }

        if (questionError.type) {
          issues.push({
            key: `custom_questions.${index}.type`,
            label: questionError.type.message ?? `Answer type for Question ${index + 1} is invalid`,
          });
        }
      });
    }

    /*
     * Fallback.
     *
     * This protects against a future schema validation
     * error that is not explicitly mapped above.
     */

    if (issues.length === 0) {
      issues.push({
        key: "rsvp",
        label: "Please review the RSVP fields and fix the validation errors.",
      });
    }

    setIssueCount(issues.length);
    setValidationIssues(issues);
    setSaveStatus("validation");

    toast.error(`Please fix ${issues.length} validation ${issues.length === 1 ? "issue" : "issues"} before continuing.`);
  };

  /* ------------------------------------------------------------------------ */
  /* BACK                                                                     */
  /* ------------------------------------------------------------------------ */

  const onHandleBack = () => {
    resetDraft();
    onCancel();
  };

  /* ------------------------------------------------------------------------ */
  /* PREVIOUS                                                                 */
  /* ------------------------------------------------------------------------ */

  const handlePrevious = () => {
    resetDraft();
    onPrev();
  };

  /* ------------------------------------------------------------------------ */
  /* SUBMIT                                                                   */
  /* ------------------------------------------------------------------------ */

  const handleSubmit = (values: FormValues) => {
    if (mutation.isPending) {
      return;
    }

    /* ---------------------------------------------------------------------- */
    /* EVENT ID                                                               */
    /* ---------------------------------------------------------------------- */

    if (!eventId) {
      setSaveStatus("error");

      toast.error("Event ID is missing. Please reload the invitation.");

      return;
    }

    /* ---------------------------------------------------------------------- */
    /* CUSTOM VALIDATION                                                      */
    /* ---------------------------------------------------------------------- */

    const issues = validateRSVP(values);

    if (issues.length > 0) {
      setIssueCount(issues.length);
      setValidationIssues(issues);
      setSaveStatus("validation");

      toast.error(`Please fix ${issues.length} validation ${issues.length === 1 ? "issue" : "issues"} before continuing.`);

      return;
    }

    /* ---------------------------------------------------------------------- */
    /* CLEAR VALIDATION STATE                                                 */
    /* ---------------------------------------------------------------------- */

    setIssueCount(0);
    setValidationIssues([]);
    setSaveStatus("saving");

    /* ---------------------------------------------------------------------- */
    /* NORMALIZE DATA                                                         */
    /* ---------------------------------------------------------------------- */

    const normalizedQuestions = values.custom_questions.map((question) => ({
      ...question,
      label: question.label.trim(),
    }));

    const normalizedData = {
      ...values,

      max_plus_ones: values.allow_plus_one ? (values.max_plus_ones ?? 1) : 0,

      custom_questions: normalizedQuestions,

      custom_rsvp_note: values.custom_rsvp_note?.trim() ?? "",
    };

    /* ---------------------------------------------------------------------- */
    /* UPDATE LOCAL DRAFT                                                     */
    /* ---------------------------------------------------------------------- */

    updateSection("rsvp", normalizedData);

    /* ---------------------------------------------------------------------- */
    /* SAVE                                                                    */
    /* ---------------------------------------------------------------------- */

    mutation.mutate(
      {
        path: "rsvp",
        stage: "rsvp",
        data: normalizedData,
      },
      {
        /* ------------------------------------------------------------------ */
        /* SUCCESS                                                            */
        /* ------------------------------------------------------------------ */

        onSuccess: async () => {
          try {
            await refreshEvent(eventKey);

            setIssueCount(0);
            setValidationIssues([]);
            setSaveStatus("saved");

            /*
             * EditorPanel decides where the user goes after save:
             * - direct: Save -> Overview
             * - next: Save & Next -> next section
             * - next + last section: Finish -> Overview
             */
            onNext();
          } catch (error) {
            console.error("Failed to refresh RSVP:", error);

            setSaveStatus("error");

            toast.error("RSVP was saved successfully, but the editor could not be refreshed.");
          }
        },

        /* ------------------------------------------------------------------ */
        /* ERROR                                                              */
        /* ------------------------------------------------------------------ */

        onError: (error: any) => {
          console.error("RSVP save failed:", error);

          setSaveStatus("error");

          const message =
            error?.message ||
            error?.error ||
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            "Failed to save RSVP. Please try again.";

          toast.error(message);
        },
      },
    );
  };

  /* ------------------------------------------------------------------------ */
  /* RENDER                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="animate-in fade-in flex h-full flex-col rounded-xl bg-white duration-500 md:rounded-none">
      <EditorHeader title="RSVP" handleBack={onHandleBack} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit, handleInvalid)}>
          <div className="overflow-auto p-5 md:h-[calc(100dvh-125px)] md:min-h-[calc(100dvh-125px)] md:rounded-none [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-[2px] [&::-webkit-scrollbar-thumb]:rounded-[10px] [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:rounded-[10px] [&::-webkit-scrollbar-track]:bg-slate-100">
            <section className="space-y-5">
              <div className="flex-1 space-y-6 overflow-y-auto">
                {/* ========================================================== */}
                {/* RSVP DEADLINE                                              */}
                {/* ========================================================== */}

                <section className="space-y-4">
                  <FormField
                    control={form.control}
                    name="rsvp_deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Deadline
                          <span className="ml-0.5 text-red-500">*</span>
                        </FormLabel>

                        <FormControl>
                          <CustomDatePicker
                            value={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => {
                              field.onChange(date ? date.toISOString() : "");
                            }}
                          />
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>

                {/* ========================================================== */}
                {/* GUEST OPTIONS                                              */}
                {/* ========================================================== */}

                <section className="space-y-4">
                  <FormField
                    control={form.control}
                    name="allow_plus_one"
                    render={({ field }) => (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Allow Plus One</p>

                          <p className="text-xs text-slate-500">Let guests bring additional people.</p>
                        </div>

                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </div>
                    )}
                  />

                  {form.watch("allow_plus_one") && (
                    <FormField
                      control={form.control}
                      name="max_plus_ones"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Maximum Additional Guests
                            <span className="ml-0.5 text-red-500">*</span>
                          </FormLabel>

                          <FormControl>
                            <Input
                              type="number"
                              min={1}
                              max={10}
                              step={1}
                              value={field.value ?? ""}
                              onChange={(event) => {
                                const value = event.target.value;

                                field.onChange(value === "" ? undefined : Number(value));
                              }}
                              onBlur={field.onBlur}
                              name={field.name}
                              ref={field.ref}
                            />
                          </FormControl>

                          <FormMessage />

                          <p className="text-[10px] text-slate-400">Choose between 1 and 10 additional guests.</p>
                        </FormItem>
                      )}
                    />
                  )}
                </section>

                {/* ========================================================== */}
                {/* PREFERENCES                                                */}
                {/* ========================================================== */}

                <section className="space-y-4">
                  <FormField
                    control={form.control}
                    name="collect_dietary"
                    render={({ field }) => (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Dietary Restrictions</p>

                          <p className="text-xs text-slate-500">Ask about allergies and food restrictions.</p>
                        </div>

                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </div>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="collect_meal_preference"
                    render={({ field }) => (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Meal Preference</p>

                          <p className="text-xs text-slate-500">Ask guests to choose their meal.</p>
                        </div>

                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </div>
                    )}
                  />
                </section>

                {/* ========================================================== */}
                {/* RSVP MESSAGE                                               */}
                {/* ========================================================== */}

                <section className="space-y-4">
                  <FormField
                    control={form.control}
                    name="custom_rsvp_note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>

                        <FormControl>
                          <Textarea
                            {...field}
                            rows={4}
                            placeholder="We kindly request your response before the RSVP deadline..."
                            className="min-h-24 border-slate-200 bg-white text-sm focus-visible:ring-1 focus-visible:ring-slate-400"
                          />
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>

                {/* ========================================================== */}
                {/* CUSTOM QUESTIONS                                           */}
                {/* ========================================================== */}

                <section className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="group relative space-y-4">
                      {/* Question Header */}

                      <div className="flex items-center justify-between">
                        <h6 className="text-xs font-bold uppercase">Question {index + 1}</h6>

                        <Button
                          size="icon"
                          type="button"
                          variant="ghost"
                          onClick={() => remove(index)}
                          className="relative opacity-0 transition group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>

                      {/* Question */}

                      <FormField
                        control={form.control}
                        name={`custom_questions.${index}.label`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Question
                              <span className="ml-0.5 text-red-500">*</span>
                            </FormLabel>

                            <FormControl>
                              <Input {...field} placeholder="Enter question" />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Answer Type */}

                      <FormField
                        control={form.control}
                        name={`custom_questions.${index}.type`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Answer Type</FormLabel>

                            <Select value={field.value} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>

                              <SelectContent>
                                <SelectItem value="text">Short Text</SelectItem>

                                <SelectItem value="textarea">Paragraph</SelectItem>

                                <SelectItem value="boolean">Yes / No</SelectItem>

                                <SelectItem value="number">Number</SelectItem>

                                <SelectItem value="select">Dropdown</SelectItem>
                              </SelectContent>
                            </Select>

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Required */}

                      <FormField
                        control={form.control}
                        name={`custom_questions.${index}.required`}
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <div>
                              <LabelForm className="font-medium">Required Question</LabelForm>

                              <p className="text-xs text-slate-500">Guests must answer this question.</p>
                            </div>

                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </div>
                        )}
                      />
                    </div>
                  ))}

                  {/* Add Question */}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      append({
                        id: crypto.randomUUID(),
                        label: "",
                        type: "text",
                        required: false,
                      })
                    }
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Question
                  </Button>
                </section>
              </div>
            </section>
          </div>

          {/* ================================================================ */}
          {/* FOOTER                                                           */}
          {/* ================================================================ */}

          <div
            className={`relative flex h-[50px] items-center gap-3 border-t border-slate-100 bg-white px-5 py-2 ${entryMode === "direct" ? "justify-end" : "justify-between"}`}
          >
            {entryMode !== "direct" && (
              <button
                type="button"
                onClick={handlePrevious}
                className="font-regular inline-flex h-full min-h-[34px] w-auto cursor-pointer items-center justify-between gap-1 rounded-md bg-gray-100 pr-4 pl-3 text-xs text-black/70 transition-all hover:bg-gray-200"
              >
                <ChevronLeft strokeWidth={1.5} size={14} />
                <span>Previous</span>
              </button>
            )}
            <button
              type="submit"
              disabled={mutation.isPending}
              className="font-regular inline-flex h-full min-h-[34px] w-auto cursor-pointer items-center justify-between gap-1 rounded-md bg-slate-800 pr-3 pl-4 text-xs text-white/90 transition-all hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? "Updating..." : entryMode === "direct" ? "Save" : isLastSection ? "Finish" : "Save & Next"}
              {entryMode === "direct" || isLastSection ? (
  <Save strokeWidth={1.5} size={14} />
) : (
  <ChevronRight strokeWidth={1.5} size={14} />
)}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}
