import type { ComponentProps } from "react";

import { RfqForm } from "@/components/features/rfq-form";
import { Heading, Icon, Section } from "@/components/primitives";
import type { SectionCopy, TrustBadge } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type RfqSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  form: ComponentProps<typeof RfqForm>;
  aside: { title: string; points: string[]; badges: TrustBadge[]; contact: { label: string; phone: string; telHref: string; email: string } };
};

/** Request-a-quote page body: the 3-step RFQ form with a "what you get" panel beside it. */
export function RfqSection({ copy, form, aside, tone, id }: RfqSectionProps) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
        <div className="flex flex-col gap-6">
          <div>
            <Heading id={id} level={2} size="lg" className="mb-2">
              {copy.title}
            </Heading>
            {copy.subtitle ? <p className="text-muted-foreground">{copy.subtitle}</p> : null}
          </div>
          <RfqForm {...form} />
        </div>
        <aside className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)] lg:self-start">
          <div className="rounded-lg bg-band p-6 text-band-foreground">
            <h2 className="mb-4 font-heading text-lg font-semibold">{aside.title}</h2>
            <ul className="grid gap-3 text-sm">
              {aside.points.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <Icon name="circle-check" className="mt-0.5 size-4 shrink-0 text-band-accent" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-2 border-t border-band-foreground/15 pt-5 text-sm">
              <p className="text-band-muted">{aside.contact.label}</p>
              <a href={aside.contact.telHref} className="flex items-center gap-2 font-semibold hover:underline">
                <Icon name="phone" className="size-4 text-band-accent" />
                {aside.contact.phone}
              </a>
              <a href={`mailto:${aside.contact.email}`} className="flex items-center gap-2 break-all hover:underline">
                <Icon name="mail" className="size-4 text-band-accent" />
                {aside.contact.email}
              </a>
            </div>
          </div>
          {aside.badges.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3">
              {aside.badges.map((b) => (
                <li key={b.title} className="flex flex-col gap-1 rounded-lg border bg-card p-3 text-sm">
                  <Icon name={b.icon} className="size-5 text-primary" />
                  <span className="font-semibold">{b.title}</span>
                  {b.detail ? <span className="text-xs text-muted-foreground">{b.detail}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </aside>
      </div>
    </Section>
  );
}
