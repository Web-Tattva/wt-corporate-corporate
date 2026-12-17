import { Section, SectionHeading } from "@/components/primitives";
import type { IconItem, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";
import { ValuesGrid } from "./values-grid";

/** Heading + grid of icon/title/description items (about values, careers perks). */
export function ValuesSection({ copy, items, tone, id }: SectionBaseProps & { copy: SectionCopy; items: IconItem[] }) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ValuesGrid items={items} />
    </Section>
  );
}
