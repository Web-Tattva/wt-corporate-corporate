import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy, TimelineEntry } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

/** Company milestones: vertical line with year markers on phones, alternating sides from lg. */
export function TimelineSection({ copy, entries, tone, id }: SectionBaseProps & { copy: SectionCopy; entries: TimelineEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ol className="relative mx-auto max-w-4xl before:absolute before:top-2 before:bottom-2 before:left-[0.4375rem] before:w-0.5 before:bg-border lg:before:left-1/2 lg:before:-translate-x-1/2">
        {entries.map((entry, i) => (
          <li key={`${entry.year}-${entry.title}`} className="relative pb-10 pl-10 last:pb-0 lg:grid lg:grid-cols-2 lg:gap-16 lg:pl-0">
            <span aria-hidden="true" className="absolute top-1.5 left-0 size-4 rounded-full border-4 border-background bg-primary ring-2 ring-primary/30 lg:left-1/2 lg:-translate-x-1/2" />
            <Reveal className={i % 2 === 0 ? "lg:col-start-1 lg:text-right" : "lg:col-start-2"}>
              <p className="font-heading text-2xl font-bold text-primary">{entry.year}</p>
              <h3 className="font-heading text-lg font-semibold">{entry.title}</h3>
              <p className="text-muted-foreground">{entry.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
