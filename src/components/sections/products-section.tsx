import { Section, SectionHeading } from "@/components/primitives";
import type { Product, ProductCategory, SectionCopy } from "@/lib/schema";

import { ProductCard } from "./product-card";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type ProductsSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  products: Product[];
  categories: ProductCategory[];
  viewLabel: string;
  viewAll?: ViewAllLink;
};

/** Featured products grid (home, industries...). */
export function ProductsSection({ copy, products, categories, viewLabel, viewAll, tone, id }: ProductsSectionProps) {
  if (products.length === 0) return null;
  const names = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} categoryName={names[product.category]} viewLabel={viewLabel} />
        ))}
      </div>
      <ViewAll link={viewAll} />
    </Section>
  );
}
