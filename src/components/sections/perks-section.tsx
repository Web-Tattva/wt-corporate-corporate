import { Reveal } from "@/components/motion/reveal";
import { Icon, Image, Section, SectionHeading } from "@/components/primitives";
import type { IconItem, ImageData, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type PerksSectionProps = SectionBaseProps & { copy: SectionCopy; items: IconItem[]; image?: ImageData };

/** Careers "why work here": heading and photo on one side, icon perks in a 2-column grid on the other. */
export function PerksSection({ copy, items, image, tone, id }: PerksSectionProps) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col">
          <SectionHeading id={id} {...copy} align="left" className="mb-6 lg:mb-8" />
          {image ? (
            <Image image={image} sizes="(min-width: 1024px) 560px, 92vw" className="aspect-[3/2] w-full rounded-lg border object-cover shadow-md" />
          ) : null}
        </div>
        <ul className="grid content-center gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.title}>
              <Reveal className="flex h-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm">
                <span className="flex size-11 items-center justify-center rounded-md bg-accent text-primary">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <h3 className="font-heading font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
