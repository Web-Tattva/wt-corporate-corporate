"use client";

import { FileText, Paperclip, X } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { cn } from "@/lib/utils";
import type { FileMeta, UiStrings } from "@/lib/schema";

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type FileDropProps<T extends FieldValues> = {
  control: Control<T>;
  /** A field holding FileMeta[] (name + size). */
  name: FieldPath<T>;
  label: string;
  optionalLabel?: string;
  /** Allowed extensions incl. dot, e.g. [".pdf", ".docx"]. */
  accept: string[];
  maxSizeMb: number;
  maxFiles: number;
  labels: UiStrings["upload"];
  errorMessages: UiStrings["form"]["errors"];
};

/**
 * File picker with drag and drop, wired to react-hook-form. UI only: it keeps each picked
 * file's name and size in the form value (the File objects stay in the browser), checks
 * type, size and count against site.json forms.upload, and lists files with a remove button.
 * The native <input type="file"> stays in the tab order and opens the OS picker.
 */
export function FileDrop<T extends FieldValues>({
  control,
  name,
  label,
  optionalLabel,
  accept,
  maxSizeMb,
  maxFiles,
  labels,
  errorMessages,
}: FileDropProps<T>) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const { field, fieldState } = useController({ control, name });
  const files = (field.value ?? []) as FileMeta[];
  const types = accept.join(", ");
  const fieldError = fieldState.error?.message
    ? (errorMessages[fieldState.error.message as keyof typeof errorMessages] ?? fieldState.error.message)
    : undefined;
  const error = localError ?? (fieldError ? fill(fieldError, { count: maxFiles, size: maxSizeMb, types }) : undefined);

  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    let problem: string | null = null;
    for (const file of Array.from(list)) {
      const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
      if (!accept.includes(ext)) {
        problem = fill(errorMessages.fileType, { types });
      } else if (file.size > maxSizeMb * 1024 * 1024) {
        problem = fill(errorMessages.fileTooLarge, { size: maxSizeMb });
      } else if (next.length >= maxFiles) {
        problem = fill(errorMessages.tooManyFiles, { count: maxFiles });
      } else if (!next.some((f) => f.name === file.name && f.size === file.size)) {
        next.push({ name: file.name, size: file.size });
      }
    }
    setLocalError(problem);
    field.onChange(next);
    field.onBlur();
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(index: number) {
    setLocalError(null);
    field.onChange(files.filter((_, i) => i !== index));
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    add(event.dataTransfer.files);
  }

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="flex items-center gap-2 text-sm leading-none font-medium">
        {label}
        {optionalLabel ? <span className="font-normal text-muted-foreground">({optionalLabel})</span> : null}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex flex-col items-center gap-2 rounded-lg border-2 border-dashed bg-surface px-4 py-6 text-center transition-colors focus-within:ring-[3px] focus-within:ring-ring/50",
          dragging ? "border-primary bg-accent" : "border-input",
          error && "border-destructive",
        )}
      >
        <Paperclip className="size-6 text-primary" aria-hidden="true" />
        <p className="text-sm">
          <span className="font-semibold text-primary underline underline-offset-4">{labels.choose}</span>{" "}
          <span className="text-muted-foreground">{labels.drop}</span>
        </p>
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {fill(labels.hint, { types, size: maxSizeMb })}
        </p>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple={maxFiles > 1}
          accept={accept.join(",")}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          aria-invalid={error ? true : undefined}
          onChange={(e) => add(e.target.files)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
      {files.length > 0 ? (
        <ul className="grid gap-2">
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}`} className="flex items-center gap-3 rounded-md border bg-card px-3 py-2 text-sm">
              <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{formatSize(file.size)}</span>
              <button
                type="button"
                onClick={() => remove(i)}
                className="flex size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">
                  {labels.remove} {file.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">{labels.demoNote}</p>
    </div>
  );
}
