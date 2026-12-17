import { MarkerSwatch, PresenceMap } from "@/components/features/presence-map";
import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeading } from "@/components/primitives";
import { PRESENCE_KINDS, type PresenceLocation, type SectionCopy, type UiStrings } from "@/lib/schema";
import { fillTemplate } from "@/lib/template";

import type { SectionBaseProps } from "./types";

type PresenceSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  locations: PresenceLocation[];
  labels: UiStrings["presence"];
};

/**
 * The "global presence" signature block: dotted world map with arcs from the head office,
 * a legend, and the full location list grouped by kind (the accessible version of the map).
 */
export function PresenceSection({ copy, locations, labels, tone, id }: PresenceSectionProps) {
  if (locations.length === 0) return null;
  const groups = PRESENCE_KINDS.map((kind) => ({ kind, items: locations.filter((l) => l.kind === kind) })).filter(
    (g) => g.items.length > 0,
  );
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <Reveal className="rounded-lg border bg-card p-3 shadow-sm sm:p-6">
        <PresenceMap locations={locations} label={labels.mapLabel} />
      </Reveal>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map(({ kind, items }) => (
          <div key={kind}>
            <h3 className="mb-3 flex items-center gap-2.5 font-heading font-semibold">
              <MarkerSwatch kind={kind} />
              {labels.legend[kind]}
              <span className="text-xs font-normal text-muted-foreground">
                {fillTemplate(labels.countries, { count: String(items.length) })}
              </span>
            </h3>
            <ul className="grid gap-1.5 text-sm">
              {items.map((l) => (
                <li key={l.name}>
                  <span className="font-medium">{l.name}</span>
                  <span className="text-muted-foreground">, {l.region}</span>
                  {l.detail ? <span className="block text-xs text-muted-foreground">{l.detail}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
