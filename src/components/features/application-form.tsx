"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { CheckboxField, SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { submitForm } from "@/lib/forms";
import {
  applicationFormSchema,
  type ApplicationFormInput,
  type ApplicationFormValues,
  type UiStrings,
} from "@/lib/schema";

import { FileDrop } from "./file-drop";

type ApplicationFormProps = {
  /** Open roles (value = job slug). A "general application" option is added. */
  roles: { value: string; label: string }[];
  copy: { form: UiStrings["form"]; application: UiStrings["application"]; upload: UiStrings["upload"] };
  upload: { accept: string[]; maxSizeMb: number };
  privacy: { label: string; href: string | null };
  endpoint: string;
};

const GENERAL = "general";

const DEFAULTS: ApplicationFormInput = {
  role: "",
  name: "",
  email: "",
  phone: "",
  experience: "",
  linkedin: "",
  note: "",
  resume: [],
  consent: false,
  company: "",
};

function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}

/**
 * Job application with CV picker (UI only, the CV is not uploaded). `?role=<job slug>`
 * (from an opening's Apply link) preselects the role. Mock reference from src/lib/forms.ts.
 */
export function ApplicationForm({ roles, copy, upload, privacy, endpoint }: ApplicationFormProps) {
  const { form: f, application: a } = copy;
  const form = useForm<ApplicationFormInput, unknown, ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  });
  const { control, handleSubmit, register, reset, setValue, formState } = form;
  const [result, setResult] = useState<{ reference: string; name: string } | null>(null);
  const [error, setError] = useState(false);
  const errors = f.errors;
  const options = [...roles, { value: GENERAL, label: a.generalRole }];

  useEffect(() => {
    const role = new URLSearchParams(window.location.search).get("role");
    if (role && roles.some((r) => r.value === role)) setValue("role", role);
  }, [roles, setValue]);

  async function onSubmit(data: ApplicationFormValues) {
    setError(false);
    const res = await submitForm({ kind: "application", input: data }, endpoint);
    if (res.ok) {
      setResult({ reference: res.reference, name: data.name });
      reset(DEFAULTS);
    } else setError(true);
  }

  if (result) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center shadow-sm">
        <CircleCheck className="size-10 text-success" aria-hidden="true" />
        <p className="font-heading text-xl font-semibold">{a.successTitle}</p>
        <p className="max-w-md text-muted-foreground">{fill(a.successMessage, result)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-5 rounded-lg border bg-card p-5 shadow-sm sm:p-8">
      <SelectField control={control} name="role" label={a.labels.role} emptyLabel={a.selectRole} options={options} errorMessages={errors} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField control={control} name="name" label={f.labels.name} placeholder={f.placeholders.name} autoComplete="name" errorMessages={errors} />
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
        <TextField control={control} name="experience" label={a.labels.experience} placeholder={a.placeholders.experience} errorMessages={errors} />
      </div>
      <TextField
        control={control}
        name="linkedin"
        type="url"
        inputMode="url"
        label={a.labels.linkedin}
        optionalLabel={f.optional}
        placeholder={a.placeholders.linkedin}
        errorMessages={errors}
      />
      <FileDrop
        control={control}
        name="resume"
        label={a.labels.resume}
        accept={upload.accept}
        maxSizeMb={upload.maxSizeMb}
        maxFiles={1}
        labels={copy.upload}
        errorMessages={errors}
      />
      <TextareaField
        control={control}
        name="note"
        label={a.labels.note}
        optionalLabel={f.optional}
        placeholder={a.placeholders.note}
        rows={3}
        errorMessages={errors}
      />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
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
      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {f.errorMessage}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="h-12 w-full sm:w-auto sm:justify-self-start" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? a.submitting : a.submit}
      </Button>
    </form>
  );
}
