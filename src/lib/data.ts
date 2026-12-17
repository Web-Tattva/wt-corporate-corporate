/**
 * Data access layer. THE ONLY place that knows where content comes from.
 *
 * Today every function reads local JSON (content/*.json, data/*.json) and validates it
 * with the zod schemas in ./schema.ts. Later a backend can replace the bodies of these
 * functions (fetch from an API/CMS/DB) without touching any page or component,
 * as long as the return types stay the same.
 *
 * Rules:
 * - Pages and components never import JSON directly. They call these functions.
 * - Every getter is async, even though JSON is synchronous today.
 * - Server-only. Never import this file from a client component: it would bundle the
 *   content JSON into browser JS. Form submission lives in ./forms.ts (client-safe).
 */
import { z } from "zod";

import {
  productCategoriesSchema,
  productsSchema,
  industriesSchema,
  facilitiesSchema,
  teamSchema,
  testimonialsSchema,
  faqsSchema,
  statsSchema,
  trustBadgesSchema,
  processSchema,
  certificationsSchema,
  clientsSchema,
  locationsSchema,
  timelineSchema,
  jobsSchema,
  officesSchema,
  documentsSchema,
  legalSchema,
  siteSchema,
  type ProductCategory,
  type Product,
  type Industry,
  type Facility,
  type TeamMember,
  type Testimonial,
  type Faq,
  type Stat,
  type TrustBadge,
  type ProcessStep,
  type Certification,
  type Client,
  type PresenceLocation,
  type TimelineEntry,
  type Job,
  type Office,
  type DocumentFile,
  type LegalKey,
  type LegalPage,
  type Site,
  type UiStrings,
} from "./schema";
import { fillTemplate } from "./template";

/* -------------------------------------------------------------------------- */
/* Loading + validation                                                       */
/* -------------------------------------------------------------------------- */

function parse<T extends z.ZodType>(file: string, schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in ${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Load + validate once per process. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | undefined;
  return () => {
    cached ??= load().catch((error: unknown) => {
      cached = undefined; // do not cache failures
      throw error;
    });
    return cached;
  };
}

const loadSite = once(async () =>
  parse("content/site.json", siteSchema, (await import("@content/site.json")).default),
);
const loadLegal = once(async () =>
  parse("content/legal.json", legalSchema, (await import("@content/legal.json")).default),
);
const loadProductCategories = once(async () =>
  parse("data/product-categories.json", productCategoriesSchema, (await import("@data/product-categories.json")).default),
);
const loadProducts = once(async () =>
  parse("data/products.json", productsSchema, (await import("@data/products.json")).default),
);
const loadIndustries = once(async () =>
  parse("data/industries.json", industriesSchema, (await import("@data/industries.json")).default),
);
const loadFacilities = once(async () =>
  parse("data/facilities.json", facilitiesSchema, (await import("@data/facilities.json")).default),
);
const loadTeam = once(async () =>
  parse("data/team.json", teamSchema, (await import("@data/team.json")).default),
);
const loadTestimonials = once(async () =>
  parse("data/testimonials.json", testimonialsSchema, (await import("@data/testimonials.json")).default),
);
const loadFaqs = once(async () =>
  parse("data/faqs.json", faqsSchema, (await import("@data/faqs.json")).default),
);
const loadStats = once(async () =>
  parse("data/stats.json", statsSchema, (await import("@data/stats.json")).default),
);
const loadTrustBadges = once(async () =>
  parse("data/trust-badges.json", trustBadgesSchema, (await import("@data/trust-badges.json")).default),
);
const loadProcess = once(async () =>
  parse("data/process.json", processSchema, (await import("@data/process.json")).default),
);
const loadCertifications = once(async () =>
  parse("data/certifications.json", certificationsSchema, (await import("@data/certifications.json")).default),
);
const loadClients = once(async () =>
  parse("data/clients.json", clientsSchema, (await import("@data/clients.json")).default),
);
const loadLocations = once(async () =>
  parse("data/locations.json", locationsSchema, (await import("@data/locations.json")).default),
);
const loadTimeline = once(async () =>
  parse("data/timeline.json", timelineSchema, (await import("@data/timeline.json")).default),
);
const loadJobs = once(async () =>
  parse("data/jobs.json", jobsSchema, (await import("@data/jobs.json")).default),
);
const loadOffices = once(async () =>
  parse("data/offices.json", officesSchema, (await import("@data/offices.json")).default),
);
const loadDocuments = once(async () =>
  parse("data/documents.json", documentsSchema, (await import("@data/documents.json")).default),
);

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export async function getSite(): Promise<Site> {
  return loadSite();
}

export async function getUi(): Promise<UiStrings> {
  return (await loadSite()).ui;
}

export async function getPage<K extends keyof Site["pages"]>(key: K): Promise<Site["pages"][K]> {
  return (await loadSite()).pages[key];
}

/** Values available to {{placeholders}} in legal.json and {name}/{year} in site.json strings. */
export async function getTemplateVars(): Promise<Record<string, string>> {
  const site = await loadSite();
  const a = site.contact.address;
  const address = [a.street, a.locality, `${a.city} ${a.postalCode}`, a.region, a.country]
    .filter(Boolean)
    .join(", ");
  return {
    url: site.url,
    year: String(new Date().getFullYear()),
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address,
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": site.compliance.grievanceOfficer?.name ?? site.business.legalName,
    "grievance.email": site.compliance.grievanceOfficer?.email ?? site.contact.email,
  };
}

/* -------------------------------------------------------------------------- */
/* Collections                                                                */
/* -------------------------------------------------------------------------- */

export async function getProductCategories(): Promise<ProductCategory[]> {
  return loadProductCategories();
}

/** Products, optionally only one category's or featured ones. */
export async function getProducts(filter: { category?: string; featured?: boolean } = {}): Promise<Product[]> {
  return (await loadProducts()).filter(
    (p) => (!filter.category || p.category === filter.category) && (!filter.featured || p.featured),
  );
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await loadProducts()).find((p) => p.slug === slug);
}

export async function getIndustries(): Promise<Industry[]> {
  return loadIndustries();
}

export async function getFacilities(): Promise<Facility[]> {
  return loadFacilities();
}

/** Leadership / team. */
export async function getTeam(): Promise<TeamMember[]> {
  return loadTeam();
}

/** Client testimonials, optionally only those tagged with a product slug. */
export async function getTestimonials(filter: { product?: string } = {}): Promise<Testimonial[]> {
  return (await loadTestimonials()).filter((t) => !filter.product || t.product === filter.product);
}

/** All FAQs, or (with a product slug) the ones tagged for that product. */
export async function getFaqs(product?: string): Promise<Faq[]> {
  const faqs = await loadFaqs();
  return product ? faqs.filter((f) => f.products?.includes(product)) : faqs;
}

export async function getStats(): Promise<Stat[]> {
  return loadStats();
}

export async function getTrustBadges(): Promise<TrustBadge[]> {
  return loadTrustBadges();
}

/** Quality / process steps. */
export async function getProcessSteps(): Promise<ProcessStep[]> {
  return loadProcess();
}

export async function getCertifications(): Promise<Certification[]> {
  return loadCertifications();
}

export async function getClients(): Promise<Client[]> {
  return loadClients();
}

/** Points on the global presence map (HQ, plants, offices, export markets). */
export async function getLocations(): Promise<PresenceLocation[]> {
  return loadLocations();
}

export async function getTimeline(): Promise<TimelineEntry[]> {
  return loadTimeline();
}

/** Current openings. */
export async function getJobs(): Promise<Job[]> {
  return loadJobs();
}

/** Offices, plants and branches (contact page). */
export async function getOffices(): Promise<Office[]> {
  return loadOffices();
}

/** Company-level downloads (company profile, quality policy...). */
export async function getDocuments(): Promise<DocumentFile[]> {
  return loadDocuments();
}

/** Collections whose items have a slug and can be fetched one by one. */
type SluggedCollections = {
  products: Product;
};

const itemResolvers: {
  [C in keyof SluggedCollections]: (slug: string) => Promise<SluggedCollections[C] | undefined>;
} = {
  products: getProduct,
};

/** Generic single-item lookup by slug. Returns undefined when not found. */
export async function getItem<C extends keyof SluggedCollections>(
  collection: C,
  slug: string,
): Promise<SluggedCollections[C] | undefined> {
  const resolve: (slug: string) => Promise<SluggedCollections[C] | undefined> = itemResolvers[collection];
  return resolve(slug);
}

/* -------------------------------------------------------------------------- */
/* Legal pages                                                                */
/* -------------------------------------------------------------------------- */

function fillLegalPage(page: LegalPage, vars: Record<string, string>): LegalPage {
  const fill = (s: string) => fillTemplate(s, vars, `content/legal.json (${page.key})`);
  return {
    ...page,
    title: fill(page.title),
    description: fill(page.description),
    intro: page.intro.map(fill),
    sections: page.sections.map((section) => ({
      heading: fill(section.heading),
      paragraphs: section.paragraphs.map(fill),
      list: section.list.map(fill),
    })),
  };
}

/** Legal pages enabled in site.json compliance.legalPages, with placeholders filled in. */
export async function getLegalPages(): Promise<LegalPage[]> {
  const [site, legal, vars] = await Promise.all([loadSite(), loadLegal(), getTemplateVars()]);
  const enabled = site.compliance.legalPages;
  return legal.pages
    .filter((page) => enabled[page.key as LegalKey])
    .map((page) => fillLegalPage(page, vars));
}

export async function getLegalPage(slug: string): Promise<LegalPage | undefined> {
  return (await getLegalPages()).find((p) => p.slug === slug);
}
