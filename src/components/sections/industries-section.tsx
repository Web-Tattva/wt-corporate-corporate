import { Reveal } from "@/components/motion/reveal";
import { Icon, Section, SectionHeading } from "@/components/primitives";
import type { Industry, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type IndustriesSectionProps = SectionBaseProps & {
  /** Omit on the industries page (the page header is the title). */
  copy?: SectionCopy;
  industries: Industry[];
  /** detailed: show each industry's offerings (industries page). */
  detailed?: boolean;
  viewAll?: ViewAllLink;
};

/**
 * Industries served as icon cards. Each card has id=<slug> so product pages can link to
 * /industries#<slug>. `detailed` adds the ticked list of what is supplied.
 */
export function IndustriesSection({ copy, industries, detailed = false, viewAll, tone, id }: IndustriesSectionProps) {
  if (industries.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      {copy ? <SectionHeading id={id} {...copy} /> : <h2 id={id} className="sr-only">{industries.map((i) => i.name).join(", ")}</h2>}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {industries.map((industry) => (
          <li key={industry.slug} id={detailed ? industry.slug : undefined} className="scroll-mt-24">
            <Reveal className="h-full">
              <div className="flex h-full flex-col gap-3 rounded-lg border border-t-4 border-t-primary bg-card p-6 shadow-sm">
                <span className="flex size-12 items-center justify-center rounded-md bg-accent text-primary">
                  <Icon name={industry.icon} className="size-6" />
                </span>
                <h3 className="font-heading text-lg font-semibold">{industry.name}</h3>
                <p className="text-muted-foreground">{industry.summary}</p>
                {detailed && industry.offerings.length > 0 ? (
                  <ul className="mt-auto grid gap-1.5 border-t pt-4 text-sm">
                    {industry.offerings.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      <ViewAll link={viewAll} />
    </Section>
  );
}
