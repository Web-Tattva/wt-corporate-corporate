import { Container, Icon } from "@/components/primitives";
import type { Product, ProductCategory } from "@/lib/schema";
import { fillTemplate } from "@/lib/template";
import { cn } from "@/lib/utils";

import { ProductCard } from "./product-card";
import type { SectionBaseProps } from "./types";

type ProductIndexProps = SectionBaseProps & {
  categories: ProductCategory[];
  products: Product[];
  labels: { categoriesLabel: string; productCount: string; viewProduct: string };
};

/**
 * Products page body: a sticky row of category chips (in-page anchors, no JS) and one
 * group per category with its products. Groups have id=<category slug>, so links like
 * /products#tablets (footer, category tiles) land on the right group.
 */
export function ProductIndex({ categories, products, labels, tone, id }: ProductIndexProps) {
  const groups = categories
    .map((category) => ({ category, items: products.filter((p) => p.category === category.slug) }))
    .filter((g) => g.items.length > 0);
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("pb-section", tone === "surface" && "bg-surface")}>
      <h2 id={id} className="sr-only">
        {labels.categoriesLabel}
      </h2>
      <nav aria-label={labels.categoriesLabel} className="sticky top-header z-30 border-b bg-background">
        <Container>
          <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 py-3 [scrollbar-width:none]">
            {groups.map(({ category, items }) => (
              <li key={category.slug} className="shrink-0">
                <a
                  href={`#${category.slug}`}
                  className="flex h-10 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon name={category.icon} className="size-4 text-primary" />
                  {category.name}
                  <span className="rounded-full bg-accent px-1.5 text-xs text-accent-foreground">{items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
      <Container className="flex flex-col gap-14 pt-10 sm:gap-16 sm:pt-12">
        {groups.map(({ category, items }) => (
          <section key={category.slug} id={category.slug} aria-labelledby={`${category.slug}-title`} className="scroll-mt-36">
            <div className="mb-6 flex flex-col gap-2 border-l-4 border-primary pl-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
              <div className="flex flex-col gap-1">
                <h3 id={`${category.slug}-title`} className="font-heading text-2xl font-bold">
                  {category.name}
                </h3>
                <p className="max-w-2xl text-muted-foreground">{category.summary}</p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-highlight">
                {fillTemplate(labels.productCount, { count: String(items.length) })}
              </span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((product) => (
                <ProductCard key={product.slug} product={product} viewLabel={labels.viewProduct} headingLevel={4} />
              ))}
            </div>
          </section>
        ))}
      </Container>
    </section>
  );
}
