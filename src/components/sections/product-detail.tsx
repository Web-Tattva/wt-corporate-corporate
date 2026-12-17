import Link from "next/link";

import { DocumentCard, type DocumentLabels } from "@/components/features/document-card";
import { SpecTable } from "@/components/features/spec-table";
import { BrandIcon, Button, Icon, Image, Section } from "@/components/primitives";
import type { Industry, Product, ProductCategory, UiStrings } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type ProductDetailProps = SectionBaseProps & {
  product: Product;
  category?: ProductCategory;
  industries: Industry[];
  labels: UiStrings["products"];
  documentLabels: DocumentLabels;
  specsNote?: string;
  /** Request-a-quote link with this product preselected. */
  quoteHref: string;
  /** WhatsApp link with a prefilled message naming the product. */
  whatsappHref: string;
  externalLabel: string;
};

function TickList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-3 font-heading text-lg font-semibold">{title}</h3>
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-muted-foreground">
            <Icon name="circle-check" className="mt-0.5 size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Product page body: photo + summary, price / MOQ box, quote and WhatsApp CTAs and the
 * brochure card on top; then the spec table, highlights, uses, pack sizes and the
 * industries it is supplied to.
 */
export function ProductDetail({
  product,
  category,
  industries,
  labels,
  documentLabels,
  specsNote,
  quoteHref,
  whatsappHref,
  externalLabel,
  tone,
  id,
}: ProductDetailProps) {
  const supplied = industries.filter((i) => product.industries.includes(i.slug));
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)] lg:self-start">
          <div className="relative overflow-hidden rounded-lg border bg-card shadow-sm">
            <Image
              image={product.image}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 560px, 92vw"
              className="aspect-[4/3] w-full object-cover"
            />
            {category ? (
              <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-sm bg-background px-2 py-1 text-xs font-semibold text-highlight shadow-sm">
                <Icon name={category.icon} className="size-3.5" />
                {category.name}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 id={id} className="font-heading text-2xl font-bold">
              {product.summary}
            </h2>
            {product.description.map((p) => (
              <p key={p} className="text-muted-foreground">
                {p}
              </p>
            ))}
          </div>

          {product.price || product.moq ? (
            <div className="rounded-lg border bg-surface p-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                {product.price ? (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-sm text-muted-foreground">{labels.price}</dt>
                    <dd className="font-heading text-xl font-bold">{product.price}</dd>
                  </div>
                ) : null}
                {product.moq ? (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-sm text-muted-foreground">{labels.moq}</dt>
                    <dd className="font-heading text-xl font-bold">{product.moq}</dd>
                  </div>
                ) : null}
              </dl>
              {product.price ? <p className="mt-3 text-xs text-muted-foreground">{labels.priceNote}</p> : null}
            </div>
          ) : null}

          <div className="grid gap-3 min-[420px]:grid-cols-2">
            <Button asChild size="lg" className="h-12">
              <Link href={quoteHref} prefetch={false}>
                {labels.requestQuote}
                <Icon name="arrow-right" className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <BrandIcon name="whatsapp" className="size-4" />
                {labels.enquireWhatsApp}
                <span className="sr-only"> {externalLabel}</span>
              </a>
            </Button>
          </div>

          {product.brochure ? (
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold tracking-wider text-highlight uppercase">{labels.brochureTitle}</h3>
              <DocumentCard document={product.brochure} labels={documentLabels} />
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <h3 className="font-heading text-lg font-semibold">{labels.specsTitle}</h3>
            <SpecTable rows={product.specs} caption={`${labels.specsCaption}: ${product.name}`} />
            {specsNote ? <p className="text-xs text-muted-foreground">{specsNote}</p> : null}
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <TickList title={labels.highlightsTitle} items={product.highlights} />
            <TickList title={labels.applicationsTitle} items={product.applications} />
            <TickList title={labels.packagingTitle} items={product.packaging} />
            {supplied.length > 0 ? (
              <div>
                <h3 className="mb-3 font-heading text-lg font-semibold">{labels.industriesTitle}</h3>
                <ul className="flex flex-wrap gap-2">
                  {supplied.map((industry) => (
                    <li key={industry.slug}>
                      <Link
                        href={`/industries#${industry.slug}`}
                        className="flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm hover:border-primary hover:text-primary"
                      >
                        <Icon name={industry.icon} className="size-4 text-primary" />
                        {industry.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Section>
  );
}
