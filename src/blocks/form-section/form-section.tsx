import type { FormEvent, ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { cn } from "@/lib/utils";
import { Alert } from "@/ui/alert";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";

export interface FormSectionProps extends Pick<BlockStateProps, "loading" | "error"> {
  /** What the group of settings is about. Sentence case. */
  title: string;
  /** One line under the title saying what changing them does. */
  description?: string;
  /** The fields: `Field`s with their controls, stacked. */
  children: ReactNode;
  /** Makes the section a form with its own save. Called on a valid submit. */
  onSubmit?: () => void;
  /** The row under the fields: `FormActions`, or a single button. */
  footer?: ReactNode;
  className?: string;
}

/**
 * A group of related settings in one frame: a title, the fields, and its own
 * save when it has one. A settings screen is a column of these. The browser's
 * validation runs on submit (`required`, `type="email"`); show a rejected
 * value through `Field`'s `error`.
 *
 * @avoid A form that creates one thing in one go: put its fields in a
 *   `Dialog` or a `Sheet`. Read-only values: that is `DetailList`.
 * @example
 * <FormSection
 *   title="Profile"
 *   description="How you appear to your team"
 *   onSubmit={save}
 *   footer={<FormActions dirty={dirty} saving={saving} onDiscard={reset} />}
 * >
 *   <Field label="Name"><Input value={name} onChange={(event) => setName(event.target.value)} required /></Field>
 * </FormSection>
 */
export function FormSection({ title, description, children, onSubmit, footer, loading, error, className }: FormSectionProps) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.();
  };
  const body = (
    <>
      <div className="flex flex-col gap-4 px-5 py-4">
        <BlockStates
          loading={loading}
          error={error}
          isEmpty={false}
          skeleton={
            <div className="flex flex-col gap-4">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-full rounded-lg" />
                </div>
              ))}
            </div>
          }
        >
          {children}
        </BlockStates>
      </div>
      {footer && !loading && !error ? (
        <div className="flex min-h-13 items-center justify-end gap-2 border-t border-hairline bg-surface-sunken px-5 py-2.5">{footer}</div>
      ) : null}
    </>
  );

  return (
    <section data-slot="form-section" className={cn("overflow-hidden rounded-xl border border-table-border bg-card", className)}>
      <header className="px-5 pt-4">
        <h2 className="text-sm font-medium text-ink">{title}</h2>
        {description ? <p className="text-sm text-ink-tertiary">{description}</p> : null}
      </header>
      {onSubmit ? <form onSubmit={submit}>{body}</form> : body}
    </section>
  );
}

export interface FormActionsProps {
  /** Something changed since the last save. Save and Discard are off until then. */
  dirty: boolean;
  /** The save is in flight. */
  saving?: boolean;
  /** The last save went through; says so until the next change. */
  saved?: boolean;
  /** Why the last save failed. Shown beside the buttons and announced. */
  error?: string | null;
  /** Puts the fields back to the saved values. */
  onDiscard?: () => void;
  submitLabel?: string;
}

/**
 * The save row of a `FormSection`: what state the form is in, Discard and
 * Save. Save submits the section's form.
 */
export function FormActions({ dirty, saving = false, saved = false, error, onDiscard, submitLabel = "Save" }: FormActionsProps) {
  return (
    <>
      <div className="mr-auto min-w-0">
        {error ? (
          <Alert tone="danger" className="border-0 bg-transparent p-0">
            {error}
          </Alert>
        ) : (
          <p role="status" className="text-sm text-ink-tertiary">
            <span key={saved && !dirty ? "saved" : "idle"} data-slot="text-swap">
              {saved && !dirty ? "Saved" : ""}
            </span>
          </p>
        )}
      </div>
      {onDiscard ? (
        <Button type="button" variant="ghost" size="sm" disabled={!dirty || saving} onClick={onDiscard}>
          Discard
        </Button>
      ) : null}
      <Button type="submit" variant="primary" size="sm" disabled={!dirty || saving} aria-busy={saving}>
        {submitLabel}
      </Button>
    </>
  );
}
