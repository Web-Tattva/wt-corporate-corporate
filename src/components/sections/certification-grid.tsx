import { DocumentCard, type DocumentLabels } from "@/components/features/document-card";
import { Reveal } from "@/components/motion/reveal";
import { Badge, Icon, Section, SectionHeading } from "@/components/primitives";
import type { Certification, SectionCopy, UiStrings } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type CertificationGridProps = SectionBaseProps & {
  copy: SectionCopy;
  certifications: Certification[];
  labels: UiStrings["certifications"];
  documentLabels: DocumentLabels;
  sampleLabel: string;
};

/**
 * Quality page: one large "seal" badge per certification with issuer, scope, validity and
 * an optional certificate download.
 */
export function CertificationGrid({ copy, certifications, labels, documentLabels, sampleLabel, tone, id }: CertificationGridProps) {
  if (certifications.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {certifications.map((cert) => (
          <li key={cert.title}>
            <Reveal className="h-full">
              <article className="flex h-full flex-col gap-4 rounded-lg border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className="relative flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-primary/40 p-1">
                    <span className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                      <Icon name={cert.icon} className="size-6" />
                    </span>
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <h3 className="font-heading text-lg leading-snug font-bold">{cert.title}</h3>
                    {cert.detail ? <p className="text-sm font-medium text-highlight">{cert.detail}</p> : null}
                  </div>
                </div>
                <dl className="grid gap-2 border-t pt-4 text-sm">
                  <div className="grid grid-cols-[6.5rem_1fr] gap-2">
                    <dt className="text-muted-foreground">{labels.issuer}</dt>
                    <dd>{cert.issuer}</dd>
                  </div>
                  {cert.scope ? (
                    <div className="grid grid-cols-[6.5rem_1fr] gap-2">
                      <dt className="text-muted-foreground">{labels.scope}</dt>
                      <dd>{cert.scope}</dd>
                    </div>
                  ) : null}
                  {cert.validUntil ? (
                    <div className="grid grid-cols-[6.5rem_1fr] gap-2">
                      <dt className="text-muted-foreground">{labels.validUntil}</dt>
                      <dd className="font-medium">{cert.validUntil}</dd>
                    </div>
                  ) : null}
                </dl>
                <div className="mt-auto flex flex-col gap-3">
                  {cert.certificate ? <DocumentCard document={cert.certificate} labels={documentLabels} /> : null}
                  {cert.sample ? <Badge variant="secondary" className="w-fit">{sampleLabel}</Badge> : null}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
