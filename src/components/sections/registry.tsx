/**
 * Section registry: lets site.json reorder sections per page.
 *
 * Every page lists its sections, in order, in site.json `pages.<page>.sections`
 * (allowed keys are validated in src/lib/schema.ts: SHARED_SECTION_KEYS + PAGE_SECTION_KEYS).
 * A page builds a map of key -> render function and hands it to <SectionList>:
 *
 *   const shared = await sharedSections({ product });
 *   <SectionList order={page.sections} sections={{ ...shared, detail: (ctx) => <ProductDetail {...ctx} ... /> }} />
 *
 * SectionList alternates the background tone (white / surface) by position, so any order
 * looks right. Sections with no data render nothing.
 */
import { Fragment, type ReactNode } from "react";

import {
  getCertifications,
  getClients,
  getDocuments,
  getFacilities,
  getFaqs,
  getIndustries,
  getLocations,
  getProcessSteps,
  getProductCategories,
  getProducts,
  getSite,
  getStats,
  getTeam,
  getTestimonials,
  getTrustBadges,
} from "@/lib/data";
import type { Product, SharedSectionKey } from "@/lib/schema";

import { CategoriesSection } from "./categories-section";
import { CertificationsStrip } from "./certifications-strip";
import { ClientLogos } from "./client-logos";
import { CtaSection } from "./cta-section";
import { DocumentsSection } from "./documents-section";
import { FacilitiesSection } from "./facilities-section";
import { FaqSection } from "./faq-section";
import { IndustriesSection } from "./industries-section";
import { PresenceSection } from "./presence-section";
import { ProcessSteps } from "./process-steps";
import { ProductsSection } from "./products-section";
import { ReviewsSection } from "./reviews-section";
import { StatsSection } from "./stats-section";
import { TeamSection } from "./team-section";
import { TrustBadges } from "./trust-badges";
import type { SectionTone } from "./types";

export type SectionContext = { tone: SectionTone; id: string };
export type SectionRender = (ctx: SectionContext) => ReactNode;

/** Renders sections in the order given by site.json. */
export function SectionList<K extends string>({ order, sections }: { order: readonly K[]; sections: Record<K, SectionRender> }) {
  return (
    <>
      {order.map((key, i) => (
        <Fragment key={key}>{sections[key]({ tone: i % 2 === 1 ? "surface" : "default", id: `section-${key}` })}</Fragment>
      ))}
    </>
  );
}

type SharedOptions = {
  /** Product page context: filters testimonials and FAQs to that product (falls back to all). */
  product?: Product;
};

/** Render functions for every shared section, with data loaded from src/lib/data.ts. */
export async function sharedSections(options: SharedOptions = {}): Promise<Record<SharedSectionKey, SectionRender>> {
  const { product } = options;
  const [site, categories, products, industries, facilities, badges, steps, stats, team, allReviews, allFaqs, certifications, clients, locations, documents] =
    await Promise.all([
      getSite(),
      getProductCategories(),
      getProducts(),
      getIndustries(),
      getFacilities(),
      getTrustBadges(),
      getProcessSteps(),
      getStats(),
      getTeam(),
      getTestimonials(),
      getFaqs(),
      getCertifications(),
      getClients(),
      getLocations(),
      getDocuments(),
    ]);
  const { ui, blocks } = site;

  // Context filters fall back to the full list, so a section is never empty just because
  // nothing is tagged for this product yet.
  const pick = <T,>(all: T[], filtered: T[]) => (filtered.length ? filtered : all);
  const reviews = product ? pick(allReviews, allReviews.filter((r) => r.product === product.slug)) : allReviews;
  const faqs = product ? pick(allFaqs, allFaqs.filter((f) => f.products?.includes(product.slug))) : allFaqs;
  const featured = products.filter((p) => p.featured && p.slug !== product?.slug);
  const productNames = Object.fromEntries(products.map((p) => [p.slug, p.name]));
  const counts: Record<string, number> = {};
  for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;

  return {
    trustBadges: (ctx) => <TrustBadges {...ctx} copy={blocks.trustBadges} badges={badges} />,
    certifications: (ctx) => (
      <CertificationsStrip {...ctx} copy={blocks.certifications} certifications={certifications} sampleLabel={ui.sampleBadge} />
    ),
    clients: (ctx) => <ClientLogos {...ctx} copy={blocks.clients} clients={clients} sampleLabel={ui.sampleBadge} />,
    products: (ctx) => (
      <ProductsSection
        {...ctx}
        copy={blocks.products}
        products={(featured.length ? featured : products).slice(0, 8)}
        categories={categories}
        viewLabel={ui.products.viewProduct}
        viewAll={{ label: ui.viewAll, href: "/products" }}
      />
    ),
    categories: (ctx) => (
      <CategoriesSection {...ctx} copy={blocks.categories} categories={categories} counts={counts} countLabel={ui.products.productCount} />
    ),
    industries: (ctx) => (
      <IndustriesSection {...ctx} copy={blocks.industries} industries={industries} viewAll={{ label: ui.viewAll, href: "/industries" }} />
    ),
    stats: (ctx) => (
      <StatsSection {...ctx} copy={blocks.stats} stats={stats} locale={site.locale} sampleLabel={ui.sampleBadge} />
    ),
    presence: (ctx) => <PresenceSection {...ctx} copy={blocks.presence} locations={locations} labels={ui.presence} />,
    facilities: (ctx) => (
      <FacilitiesSection
        {...ctx}
        copy={blocks.facilities}
        facilities={facilities}
        sampleLabel={ui.sampleBadge}
        limit={3}
        viewAll={{ label: ui.viewAll, href: "/infrastructure" }}
      />
    ),
    process: (ctx) => <ProcessSteps {...ctx} copy={blocks.process} steps={steps} />,
    documents: (ctx) => <DocumentsSection {...ctx} copy={blocks.documents} documents={documents} labels={ui.documents} />,
    reviews: (ctx) => (
      <ReviewsSection
        {...ctx}
        copy={blocks.reviews}
        reviews={reviews}
        limit={3}
        sampleLabel={ui.sampleBadge}
        productNames={productNames}
      />
    ),
    faq: (ctx) => <FaqSection {...ctx} copy={blocks.faq} faqs={faqs} limit={product ? 4 : 6} />,
    team: (ctx) => <TeamSection {...ctx} copy={blocks.team} team={team} sampleLabel={ui.sampleBadge} />,
    cta: (ctx) => <CtaSection {...ctx} copy={blocks.cta} externalLabel={ui.externalLinkSuffix} />,
  };
}
