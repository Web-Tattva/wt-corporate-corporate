import { Icon } from "@/components/primitives";
import type { DocumentFile } from "@/lib/schema";
import { fillTemplate } from "@/lib/template";
import { cn } from "@/lib/utils";

export type DocumentLabels = { download: string; pages: string; pdf: string };

type DocumentCardProps = {
  document: DocumentFile;
  labels: DocumentLabels;
  className?: string;
};

/**
 * Downloadable brochure / certificate card: file-type tile, title, description, size and
 * page count, and a download link (native `download` attribute, no JS).
 */
export function DocumentCard({ document: doc, labels, className }: DocumentCardProps) {
  const ext = doc.file.split(".").pop()?.toUpperCase() ?? labels.pdf;
  const meta = [ext, doc.size, doc.pages ? fillTemplate(labels.pages, { count: String(doc.pages) }) : null].filter(Boolean);
  return (
    <div className={cn("group relative flex items-start gap-4 rounded-lg border bg-card p-4 shadow-sm transition-colors hover:border-primary", className)}>
      <span className="relative flex h-14 w-11 shrink-0 flex-col items-center justify-end rounded-sm border-2 border-primary/30 bg-accent pb-1 text-primary">
        <Icon name={doc.icon ?? "file-text"} className="absolute top-2 size-4" />
        <span className="text-[0.6rem] font-bold tracking-wide">{ext}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <a href={doc.file} download className="font-heading leading-snug font-semibold after:absolute after:inset-0 after:rounded-lg">
          {doc.title}
        </a>
        {doc.description ? <span className="text-sm text-muted-foreground">{doc.description}</span> : null}
        <span className="text-xs text-muted-foreground">{meta.join(" · ")}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 self-center text-sm font-medium text-primary" aria-hidden="true">
        <Icon name="download" className="size-4" />
        <span className="hidden sm:inline">{labels.download}</span>
      </span>
    </div>
  );
}
