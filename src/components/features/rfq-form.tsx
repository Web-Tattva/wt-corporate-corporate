"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useController, useForm, type Control, type FieldPath } from "react-hook-form";

import { CheckboxField, SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { submitForm } from "@/lib/forms";
import { rfqFormSchema, type RfqFormInput, type RfqFormValues, type UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { FileDrop } from "./file-drop";

export type RfqProductGroup = { name: string; products: { value: string; label: string }[] };

type RfqFormProps = {
  groups: RfqProductGroup[];
  copy: { form: UiStrings["form"]; rfq: UiStrings["rfq"]; upload: UiStrings["upload"] };
  upload: { accept: string[]; maxSizeMb: number; maxFiles: number };
  privacy: { label: string; href: string | null };
  /** site.json forms.endpoint (empty = mock response). */
  endpoint: string;
};

const DEFAULTS: RfqFormInput = {
  products: [],
  quantity: "",
  destination: "",
  timeline: "",
  requirements: "",
  attachments: [],
  organisation: "",
  name: "",
  designation: "",
  email: "",
  phone: "",
  country: "",
  consent: false,
  company: "",
};

/** Fields validated before leaving each step. */
const STEP_FIELDS: FieldPath<RfqFormInput>[][] = [
  ["products"],
  ["quantity", "destination", "timeline", "requirements", "attachments"],
  ["organisation", "name", "designation", "email", "phone", "country", "consent"],
];

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Product checkboxes grouped by category, as one fieldset (value: product names). */
function ProductPicker({
  control,
  groups,
  legend,
  errors,
}: {
  control: Control<RfqFormInput>;
  groups: RfqProductGroup[];
  legend: string;
  errors: UiStrings["form"]["errors"];
}) {
  const { field, fieldState } = useController({ control, name: "products" });
  const selected = field.value ?? [];
  const toggle = (value: string, on: boolean) =>
    field.onChange(on ? [...selected, value] : selected.filter((v) => v !== value));
  const error = fieldState.error?.message;
  return (
    <fieldset className="grid gap-4" aria-describedby={error ? "rfq-products-error" : undefined}>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {groups.map((group) => (
        <div key={group.name} className="grid gap-2">
          <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{group.name}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {group.products.map((p) => {
              const checked = selected.includes(p.value);
              return (
                <li key={p.value}>
                  <label
                    className={cn(
                      "flex min-h-12 cursor-pointer items-center gap-3 rounded-md border bg-card px-3 py-2 text-sm transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
                      checked ? "border-primary bg-accent" : "hover:border-primary/50",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="size-4 shrink-0 accent-[var(--primary)]"
                      checked={checked}
                      onChange={(e) => toggle(p.value, e.target.checked)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                    {p.label}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {error ? (
        <p id="rfq-products-error" role="alert" className="text-sm font-medium text-destructive">
          {errors[error as keyof typeof errors] ?? error}
        </p>
      ) : null}
    </fieldset>
  );
}

/**
 * Request-for-quotation form: Products -> Requirement (with file attachments) -> Your details.
 * react-hook-form + zod (rfqFormSchema), validated one step at a time. `?product=<slug>` in
 * the URL (from a product page) preselects that product. Submitting returns a mock reference
 * from src/lib/forms.ts; attachments are listed by name only (UI only, nothing uploaded).
 */
export function RfqForm({ groups, copy, upload, privacy, endpoint }: RfqFormProps) {
  const { form: f, rfq: q } = copy;
  const form = useForm<RfqFormInput, unknown, RfqFormValues>({
    resolver: zodResolver(rfqFormSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  });
  const { control, handleSubmit, trigger, reset, register, setValue, formState } = form;
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<{ reference: string; name: string } | null>(null);
  const [error, setError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const errors = f.errors;
  const total = q.steps.length;

  // Preselect ?product=<slug> (value = slug, see RfqSection).
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("product");
    if (slug && groups.some((g) => g.products.some((p) => p.value === slug))) setValue("products", [slug]);
  }, [groups, setValue]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, result]);

  async function next() {
    if (await trigger(STEP_FIELDS[step], { shouldFocus: true })) setStep((s) => Math.min(s + 1, total - 1));
  }

  async function onSubmit(data: RfqFormValues) {
    setError(false);
    const res = await submitForm({ kind: "rfq", input: data }, endpoint);
    if (res.ok) setResult({ reference: res.reference, name: data.name });
    else setError(true);
  }

  if (result) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center shadow-sm">
        <CircleCheck className="size-10 text-success" aria-hidden="true" />
        <h3 ref={headingRef} tabIndex={-1} className="font-heading text-xl font-semibold outline-none">
          {q.successTitle}
        </h3>
        <p className="max-w-md text-muted-foreground">{fill(q.successMessage, result)}</p>
        <p className="rounded-md bg-surface px-4 py-2 font-mono text-lg font-semibold">
          {q.referenceLabel}: {result.reference}
        </p>
        <Button
          variant="outline"
          className="mt-2 h-11"
          onClick={() => {
            reset(DEFAULTS);
            setStep(0);
            setResult(null);
          }}
        >
          {q.startOver}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-6 rounded-lg border bg-card p-5 shadow-sm sm:p-8">
      <ol className="grid grid-cols-3 gap-2" aria-label={fill(q.stepOf, { current: step + 1, total })}>
        {q.steps.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-1.5">
            <span className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
            <span className={cn("text-xs font-medium sm:text-sm", i === step ? "text-foreground" : "text-muted-foreground")}>
              <span className="text-muted-foreground">{i + 1}. </span>
              {label}
            </span>
          </li>
        ))}
      </ol>

      <h3 ref={headingRef} tabIndex={-1} className="font-heading text-lg font-semibold outline-none">
        <span className="sr-only">{fill(q.stepOf, { current: step + 1, total })}: </span>
        {q.steps[step]}
      </h3>

      {step === 0 ? <ProductPicker control={control} groups={groups} legend={q.labels.products} errors={errors} /> : null}

      {step === 1 ? (
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField control={control} name="quantity" label={q.labels.quantity} placeholder={q.placeholders.quantity} errorMessages={errors} />
            <TextField
              control={control}
              name="destination"
              label={q.labels.destination}
              optionalLabel={f.optional}
              placeholder={q.placeholders.destination}
              errorMessages={errors}
            />
          </div>
          <SelectField
            control={control}
            name="timeline"
            label={q.labels.timeline}
            emptyLabel={q.selectTimeline}
            options={q.timelines.map((t) => ({ value: t, label: t }))}
            errorMessages={errors}
          />
          <TextareaField
            control={control}
            name="requirements"
            label={q.labels.requirements}
            optionalLabel={f.optional}
            placeholder={q.placeholders.requirements}
            rows={4}
            errorMessages={errors}
          />
          <FileDrop
            control={control}
            name="attachments"
            label={q.labels.attachments}
            optionalLabel={f.optional}
            accept={upload.accept}
            maxSizeMb={upload.maxSizeMb}
            maxFiles={upload.maxFiles}
            labels={copy.upload}
            errorMessages={errors}
          />
        </div>
      ) : null}

      {step === 2 ? (
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              control={control}
              name="organisation"
              label={q.labels.organisation}
              placeholder={q.placeholders.organisation}
              autoComplete="organization"
              errorMessages={errors}
            />
            <SelectField
              control={control}
              name="country"
              label={q.labels.country}
              emptyLabel={q.selectCountry}
              options={q.countries.map((c) => ({ value: c, label: c }))}
              errorMessages={errors}
            />
            <TextField control={control} name="name" label={f.labels.name} placeholder={f.placeholders.name} autoComplete="name" errorMessages={errors} />
            <TextField
              control={control}
              name="designation"
              label={q.labels.designation}
              optionalLabel={f.optional}
              autoComplete="organization-title"
              errorMessages={errors}
            />
            <TextField
              control={control}
              name="email"
              type="email"
              inputMode="email"
              label={f.labels.email}
              placeholder={f.placeholders.email}
              autoComplete="email"
              errorMessages={errors}
            />
            <TextField
              control={control}
              name="phone"
              type="tel"
              inputMode="tel"
              label={f.labels.phone}
              placeholder={f.placeholders.phone}
              autoComplete="tel"
              errorMessages={errors}
            />
          </div>
          <CheckboxField
            control={control}
            name="consent"
            errorMessages={errors}
            label={
              <span>
                {f.labels.consent}
                {privacy.href ? (
                  <>
                    {" "}
                    <Link href={privacy.href} className="font-medium underline underline-offset-4">
                      {privacy.label}
                    </Link>
                  </>
                ) : null}
              </span>
            }
          />
        </div>
      ) : null}

      {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {f.errorMessage}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <Button type="button" variant="outline" size="lg" className="h-12" onClick={() => setStep((s) => s - 1)}>
            {q.back}
          </Button>
        ) : (
          <span />
        )}
        {step < total - 1 ? (
          <Button type="button" size="lg" className="h-12" onClick={next}>
            {q.next}
          </Button>
        ) : (
          <Button type="submit" size="lg" className="h-12" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? q.submitting : q.submit}
          </Button>
        )}
      </div>
    </form>
  );
}
