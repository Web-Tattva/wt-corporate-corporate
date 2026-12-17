import { Reveal } from "@/components/motion/reveal";
import { Icon, Section, SectionHeading } from "@/components/primitives";
import type { Office, SectionCopy, UiStrings } from "@/lib/schema";
import { mailtoHref, telHref } from "@/lib/site-utils";

import type { SectionBaseProps } from "./types";

type OfficesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  offices: Office[];
  labels: Pick<UiStrings, "getDirections" | "externalLinkSuffix">;
};

/** Contact page: one card per office / plant with address, phone, email, hours and directions. */
export function OfficesSection({ copy, offices, labels, tone, id }: OfficesSectionProps) {
  if (offices.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {offices.map((office) => (
          <li key={office.name}>
            <Reveal className="h-full">
              <article className="flex h-full flex-col gap-4 rounded-lg border border-t-4 border-t-primary bg-card p-6 shadow-sm">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{office.kind}</p>
                  <h3 className="font-heading text-lg font-bold">{office.name}</h3>
                </div>
                <address className="flex gap-2 text-sm not-italic">
                  <Icon name="map-pin" className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>
                    {office.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </address>
                <ul className="grid gap-2 text-sm">
                  {office.phone ? (
                    <li>
                      <a href={telHref(office.phone)} className="flex min-h-6 items-center gap-2 hover:text-primary">
                        <Icon name="phone" className="size-4 text-primary" />
                        {office.phone}
                      </a>
                    </li>
                  ) : null}
                  {office.email ? (
                    <li>
                      <a href={mailtoHref(office.email)} className="flex min-h-6 items-center gap-2 break-all hover:text-primary">
                        <Icon name="mail" className="size-4 text-primary" />
                        {office.email}
                      </a>
                    </li>
                  ) : null}
                  {office.hours ? (
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Icon name="clock" className="size-4 text-primary" />
                      {office.hours}
                    </li>
                  ) : null}
                </ul>
                {office.geo ? (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${office.geo.lat},${office.geo.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <Icon name="navigation" className="size-4" />
                    {labels.getDirections}
                    <span className="sr-only"> {labels.externalLinkSuffix}</span>
                  </a>
                ) : null}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
