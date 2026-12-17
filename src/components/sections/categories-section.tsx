import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Icon, Section, SectionHeading } from "@/components/primitives";
import type { ProductCategory, SectionCopy } from "@/lib/schema";
import { fillTemplate } from "@/lib/template";

import type { SectionBaseProps } from "./types";

type CategoriesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  categories: ProductCategory[];
  /** category slug -> number of products. */
  counts: Record<string, number>;
  /** ui.products.productCount, e.g. "{count} products". */
  countLabel: string;
};

/** Category tiles linking to the matching group on /products (#<category-slug>). */
export function CategoriesSection({ copy, categories, counts, countLabel, tone, id }: CategoriesSectionProps) {
  if (categories.length === 0) return null;
  return (
    <Section tone={tone} size="sm" aria-labelledby={id}>
      <SectionHeading id={id} {...copy} align="left" className="mb-8 lg:mb-8" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {categories.map((category) => (
          <li key={category.slug}>
            <Reveal className="h-full">
              <Link
                href={`/products#${category.slug}`}
                className="group flex h-full flex-col gap-3 rounded-lg border bg-card p-4 sm:p-5 shadow-sm transition-colors hover:border-primary"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-md bg-accent text-primary">
                    <Icon name={category.icon} className="size-5" />
                  </span>
                  <Icon name="arrow-right" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
                <span className="font-heading text-base font-semibold">{category.name}</span>
                <span className="hidden text-sm text-muted-foreground sm:block">{category.summary}</span>
                <span className="mt-auto text-xs font-semibold text-highlight">
                  {fillTemplate(countLabel, { count: String(counts[category.slug] ?? 0) })}
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
