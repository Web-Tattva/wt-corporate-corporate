import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Icon, Image } from "@/components/primitives";
import { productPath } from "@/lib/routes";
import type { Product } from "@/lib/schema";

type ProductCardProps = {
  product: Product;
  /** Category name shown as a small tag above the title. */
  categoryName?: string;
  viewLabel: string;
  headingLevel?: 2 | 3 | 4;
};

/** Product tile: photo, category tag, name, short summary, price line. The whole card is the link. */
export function ProductCard({ product, categoryName, viewLabel, headingLevel = 3 }: ProductCardProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <Reveal className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-lg">
        <Image
          image={product.image}
          sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 92vw"
          className="aspect-[4/3] w-full object-cover"
        />
        <div className="flex flex-1 flex-col gap-2 p-5">
          {categoryName ? (
            <span className="text-xs font-semibold tracking-wider text-highlight uppercase">{categoryName}</span>
          ) : null}
          <Title className="font-heading text-lg leading-snug font-semibold">
            <Link href={productPath(product.slug)} className="after:absolute after:inset-0">
              {product.name}
            </Link>
          </Title>
          <p className="text-sm text-muted-foreground">{product.summary}</p>
          <div className="mt-auto flex items-center justify-between gap-3 border-t pt-3 text-sm">
            {product.price ? <span className="font-semibold">{product.price}</span> : <span />}
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary" aria-hidden="true">
              {viewLabel}
              <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
