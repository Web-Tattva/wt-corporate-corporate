/**
 * Static (non-dynamic) routes of the site. Used by the sitemap and by `pnpm validate`
 * to check that nav/footer links point at real pages.
 * When a niche adds a page (e.g. src/app/projects/page.tsx), add "/projects" here.
 */
export const STATIC_ROUTES = [
  "/",
  "/about",
  "/products",
  "/industries",
  "/infrastructure",
  "/quality",
  "/clients",
  "/careers",
  "/rfq",
  "/contact",
] as const;

/** Generated pages: one per product. */
export const productPath = (slug: string) => `/products/${slug}`;

/** Request-a-quote link with products preselected (read by the RFQ form). */
export const rfqPath = (productSlug?: string) => (productSlug ? `/rfq?product=${productSlug}` : "/rfq");

/** Careers link that preselects a role in the application form. */
export const applyPath = (jobSlug: string) => `/careers?role=${jobSlug}#apply`;

/**
 * Static export refuses a dynamic route whose generateStaticParams() returns [].
 * When a list is empty (e.g. a site with no products) we emit this one placeholder
 * slug instead; the page calls notFound() for it and scripts/postbuild.ts deletes
 * the generated folder, so nothing is published.
 */
export const EMPTY_STATIC_PARAM = "__empty";

export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: EMPTY_STATIC_PARAM }];
}
