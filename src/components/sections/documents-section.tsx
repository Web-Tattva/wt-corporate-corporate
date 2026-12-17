import { DocumentCard, type DocumentLabels } from "@/components/features/document-card";
import { Section, SectionHeading } from "@/components/primitives";
import type { DocumentFile, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type DocumentsSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  documents: DocumentFile[];
  labels: DocumentLabels;
};

/** Company downloads (profile, product list, policies) as brochure cards. */
export function DocumentsSection({ copy, documents, labels, tone, id }: DocumentsSectionProps) {
  if (documents.length === 0) return null;
  return (
    <Section tone={tone} size="sm" aria-labelledby={id}>
      <SectionHeading id={id} {...copy} align="left" className="mb-8 lg:mb-8" />
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {documents.map((doc) => (
          <li key={doc.file}>
            <DocumentCard document={doc} labels={labels} className="h-full" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
