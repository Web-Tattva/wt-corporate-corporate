import { Reveal } from "@/components/motion/reveal";
import { Badge, Icon, Image, Section, SectionHeading } from "@/components/primitives";
import type { Facility, SectionCopy, UiStrings } from "@/lib/schema";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type FacilitiesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  facilities: Facility[];
  sampleLabel: string;
  limit?: number;
  viewAll?: ViewAllLink;
};

/** Facility cards (photo, location, name, key figures). Shared section for home / about. */
export function FacilitiesSection({ copy, facilities, sampleLabel, limit, viewAll, tone, id }: FacilitiesSectionProps) {
  if (facilities.length === 0) return null;
  const shown = limit ? facilities.slice(0, limit) : facilities;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((facility) => (
          <li key={facility.slug}>
            <Reveal className="h-full">
              <article className="flex h-full flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
                <Image image={facility.image} sizes="(min-width: 1024px) 380px, (min-width: 768px) 45vw, 92vw" className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-highlight uppercase">
                    <Icon name="map-pin" className="size-3.5" />
                    {facility.location}
                  </p>
                  <h3 className="font-heading text-lg font-semibold">{facility.name}</h3>
                  <p className="text-sm text-muted-foreground">{facility.summary}</p>
                  {facility.specs.length > 0 ? (
                    <dl className="mt-auto grid grid-cols-2 gap-3 border-t pt-3">
                      {facility.specs.slice(0, 2).map((spec) => (
                        <div key={spec.label} className="flex flex-col-reverse">
                          <dt className="text-xs text-muted-foreground">{spec.label}</dt>
                          <dd className="text-sm font-semibold">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {facility.sample ? <Badge variant="secondary" className="w-fit">{sampleLabel}</Badge> : null}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
      <ViewAll link={viewAll} />
    </Section>
  );
}

type FacilityListProps = SectionBaseProps & {
  facilities: Facility[];
  labels: UiStrings["facilities"] & { specs: string };
  sampleLabel: string;
  heading: string;
};

/**
 * Infrastructure page body: one row per facility, photo alternating left/right, with the
 * key figures table, equipment list and approvals.
 */
export function FacilityList({ facilities, labels, sampleLabel, heading, tone, id }: FacilityListProps) {
  if (facilities.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <h2 id={id} className="sr-only">
        {heading}
      </h2>
      <div className="flex flex-col gap-16 lg:gap-20">
        {facilities.map((facility, i) => (
          <article key={facility.slug} id={facility.slug} className="grid scroll-mt-24 items-start gap-8 lg:grid-cols-2 lg:gap-14">
            <Reveal className={i % 2 === 1 ? "lg:order-2" : undefined}>
              <Image
                image={facility.image}
                preload={i === 0}
                sizes="(min-width: 1024px) 560px, 92vw"
                className="aspect-[3/2] w-full rounded-lg border object-cover shadow-md"
              />
            </Reveal>
            <div className="flex flex-col gap-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wider text-highlight uppercase">
                <Icon name="map-pin" className="size-4" />
                {facility.location}
              </p>
              <h3 className="font-heading text-2xl font-bold sm:text-3xl">{facility.name}</h3>
              <p className="text-lg text-muted-foreground">{facility.summary}</p>
              {facility.specs.length > 0 ? (
                <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border min-[420px]:grid-cols-3" aria-label={labels.specs}>
                  {facility.specs.map((spec) => (
                    <div key={spec.label} className="flex flex-col-reverse gap-0.5 bg-card p-3">
                      <dt className="text-xs text-muted-foreground">{spec.label}</dt>
                      <dd className="font-heading font-bold text-primary">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {facility.equipment.length > 0 ? (
                <div>
                  <h4 className="mb-2 font-semibold">{labels.equipment}</h4>
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {facility.equipment.map((item) => (
                      <li key={item} className="flex gap-2 text-sm text-muted-foreground">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-2">
                {facility.certifiedBy.length > 0 ? (
                  <>
                    <span className="text-sm font-semibold">{labels.certifiedBy}:</span>
                    {facility.certifiedBy.map((c) => (
                      <span key={c} className="inline-flex items-center gap-1 rounded-sm border border-primary/30 bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                        <Icon name="shield-check" className="size-3.5" />
                        {c}
                      </span>
                    ))}
                  </>
                ) : null}
                {facility.sample ? <Badge variant="secondary">{sampleLabel}</Badge> : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
