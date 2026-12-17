/**
 * pnpm validate
 *
 * Validates content/*.json and data/*.json against the zod schemas in src/lib/schema.ts,
 * then runs cross-file checks. Exits with code 1 on any error. Runs before every build.
 *
 * "Live mode" = demoBadge.enabled is false (a real client site). Live mode adds checks
 * that block shipping placeholder content (sample reviews, example.com, ...).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { productPath, STATIC_ROUTES } from "../src/lib/routes";
import {
  certificationsSchema,
  clientsSchema,
  documentsSchema,
  facilitiesSchema,
  faqsSchema,
  industriesSchema,
  jobsSchema,
  legalSchema,
  locationsSchema,
  officesSchema,
  processSchema,
  productCategoriesSchema,
  productsSchema,
  siteSchema,
  statsSchema,
  teamSchema,
  testimonialsSchema,
  timelineSchema,
  trustBadgesSchema,
  type DocumentFile,
  type ImageData,
} from "../src/lib/schema";
import { fillTemplate } from "../src/lib/template";

const root = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

function load<T extends z.ZodType>(file: string, schema: T): z.output<T> | undefined {
  const path = join(root, file);
  if (!existsSync(path)) {
    errors.push(`${file}: file is missing`);
    return undefined;
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid JSON: ${(error as Error).message}`);
    return undefined;
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    errors.push(`${file}:\n${z.prettifyError(result.error)}`);
    return undefined;
  }
  return result.data;
}

const site = load("content/site.json", siteSchema);
const legal = load("content/legal.json", legalSchema);
const categories = load("data/product-categories.json", productCategoriesSchema);
const products = load("data/products.json", productsSchema);
const industries = load("data/industries.json", industriesSchema);
const facilities = load("data/facilities.json", facilitiesSchema);
const team = load("data/team.json", teamSchema);
const testimonials = load("data/testimonials.json", testimonialsSchema);
const faqs = load("data/faqs.json", faqsSchema);
const stats = load("data/stats.json", statsSchema);
const badges = load("data/trust-badges.json", trustBadgesSchema);
const process_ = load("data/process.json", processSchema);
const certifications = load("data/certifications.json", certificationsSchema);
const clients = load("data/clients.json", clientsSchema);
const locations = load("data/locations.json", locationsSchema);
const timeline = load("data/timeline.json", timelineSchema);
const jobs = load("data/jobs.json", jobsSchema);
const offices = load("data/offices.json", officesSchema);
const documents = load("data/documents.json", documentsSchema);

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

function checkImage(file: string, image: ImageData | undefined) {
  if (!image || !image.src.startsWith("/")) return;
  if (!existsSync(join(root, "public", image.src))) {
    errors.push(`${file}: image not found in /public: ${image.src}`);
  }
}

function checkDocument(file: string, doc: DocumentFile | undefined) {
  if (!doc) return;
  if (!existsSync(join(root, "public", doc.file))) {
    errors.push(`${file}: document not found in /public: ${doc.file}`);
  }
}

if (
  site && legal && categories && products && industries && facilities && team && testimonials && faqs &&
  stats && badges && process_ && certifications && clients && locations && timeline && jobs && offices && documents
) {
  const live = !site.demoBadge.enabled;

  // Slugs and uniqueness
  const unique = (file: string, values: string[], what = "slug") => {
    for (const v of duplicates(values)) errors.push(`${file}: duplicate ${what} "${v}"`);
  };
  unique("data/product-categories.json", categories.map((c) => c.slug));
  unique("data/products.json", products.map((p) => p.slug));
  unique("data/industries.json", industries.map((i) => i.slug));
  unique("data/facilities.json", facilities.map((f) => f.slug));
  unique("data/jobs.json", jobs.map((j) => j.slug));
  unique("content/legal.json", legal.pages.map((p) => p.slug));
  unique("data/faqs.json", faqs.map((f) => f.question), "question");
  unique("data/clients.json", clients.map((c) => c.name), "name");
  unique("data/certifications.json", certifications.map((c) => c.title), "title");

  // Cross-references between data files
  const categorySlugs = new Set(categories.map((c) => c.slug));
  const productSlugs = new Set(products.map((p) => p.slug));
  const industrySlugs = new Set(industries.map((i) => i.slug));
  const certTitles = new Set(certifications.map((c) => c.title));
  products.forEach((p) => {
    if (!categorySlugs.has(p.category)) errors.push(`data/products.json (${p.slug}): unknown category "${p.category}"`);
    p.industries.forEach((i) => {
      if (!industrySlugs.has(i)) errors.push(`data/products.json (${p.slug}): unknown industry "${i}"`);
    });
  });
  categories.forEach((c) => {
    if (!products.some((p) => p.category === c.slug)) warnings.push(`data/product-categories.json (${c.slug}): has no products`);
  });
  testimonials.forEach((t) => {
    if (t.product && !productSlugs.has(t.product)) errors.push(`data/testimonials.json (${t.name}): unknown product "${t.product}"`);
  });
  faqs.forEach((f) =>
    f.products?.forEach((p) => {
      if (!productSlugs.has(p)) errors.push(`data/faqs.json ("${f.question}"): unknown product "${p}"`);
    }),
  );
  facilities.forEach((f) =>
    f.certifiedBy.forEach((c) => {
      if (!certTitles.has(c)) warnings.push(`data/facilities.json (${f.slug}): "${c}" is not a title in data/certifications.json`);
    }),
  );
  if (!locations.some((l) => l.kind === "hq")) warnings.push("data/locations.json: no head office (kind \"hq\") on the map");

  // Internal links must point at real pages
  const enabledLegal = legal.pages.filter((p) => site.compliance.legalPages[p.key]);
  const knownRoutes = new Set<string>([
    ...STATIC_ROUTES,
    ...products.map((p) => productPath(p.slug)),
    ...enabledLegal.map((p) => `/legal/${p.slug}`),
  ]);
  const normalize = (href: string) => {
    const path = href.split(/[?#]/)[0] ?? "/";
    return path === "/" ? "/" : path.replace(/\/+$/, "");
  };
  const links = [
    ...site.nav.main.map((l) => ["nav.main", l.href] as const),
    ["nav.cta", site.nav.cta.href] as const,
    ...site.footer.columns.flatMap((c) => c.links.map((l) => [`footer.columns "${c.title}"`, l.href] as const)),
    ["pages.home.hero.primaryCta", site.pages.home.hero.primaryCta.href] as const,
    ...(site.pages.home.hero.secondaryCta
      ? [["pages.home.hero.secondaryCta", site.pages.home.hero.secondaryCta.href] as const]
      : []),
    ["blocks.cta.primary", site.blocks.cta.primary.href] as const,
    ...(site.blocks.cta.secondary ? [["blocks.cta.secondary", site.blocks.cta.secondary.href] as const] : []),
  ];
  for (const [where, href] of links) {
    if (href.startsWith("/") && !knownRoutes.has(normalize(href))) {
      errors.push(
        `content/site.json ${where}: "${href}" is not a page. Known pages: ${[...knownRoutes].join(", ")} (add new pages to src/lib/routes.ts)`,
      );
    }
  }
  // "/products#tablets" style anchors must name a real category
  for (const [where, href] of links) {
    const [path, hash] = href.split("#");
    if (hash && normalize(path ?? "") === "/products" && !categorySlugs.has(hash)) {
      errors.push(`content/site.json ${where}: "#${hash}" is not a product category slug`);
    }
  }

  // Legal placeholders must all resolve
  const a = site.contact.address;
  const vars: Record<string, string> = {
    url: site.url,
    year: "2000",
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address: [a.street, a.locality, a.city].join(", "),
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": "x",
    "grievance.email": "x",
  };
  for (const page of legal.pages) {
    const texts = [
      page.title,
      page.description,
      ...page.intro,
      ...page.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...s.list]),
    ];
    for (const text of texts) {
      try {
        fillTemplate(text, vars, `content/legal.json (${page.key})`);
      } catch (error) {
        errors.push((error as Error).message);
      }
    }
  }

  // Images and documents exist in /public
  checkImage("content/site.json business.logo", site.business.logo);
  checkImage("content/site.json pages.home.hero.image", site.pages.home.hero.image);
  checkImage("content/site.json pages.about.story.image", site.pages.about.story.image);
  checkImage("content/site.json pages.quality.policy.image", site.pages.quality.policy.image);
  checkImage("content/site.json pages.careers.perks.image", site.pages.careers.perks.image);
  products.forEach((p) => {
    checkImage(`data/products.json (${p.slug})`, p.image);
    checkDocument(`data/products.json (${p.slug}).brochure`, p.brochure);
  });
  industries.forEach((i) => checkImage(`data/industries.json (${i.slug})`, i.image));
  facilities.forEach((f) => checkImage(`data/facilities.json (${f.slug})`, f.image));
  team.forEach((t) => checkImage(`data/team.json (${t.name})`, t.image));
  clients.forEach((c) => checkImage(`data/clients.json (${c.name})`, c.logo));
  certifications.forEach((c) => checkDocument(`data/certifications.json (${c.title})`, c.certificate));
  documents.forEach((d) => checkDocument("data/documents.json", d));

  // Opening hours sanity
  site.contact.hours.forEach((h, i) => {
    if (h.opens === h.closes) {
      errors.push(`content/site.json contact.hours[${i}]: opens and closes are both ${h.opens}`);
    } else if (h.opens > h.closes) {
      warnings.push(`content/site.json contact.hours[${i}]: closes (${h.closes}) before opens (${h.opens}); treated as closing after midnight.`);
    }
  });

  // SEO length hints (warnings only)
  const seoPages = [
    ["seo", site.seo.defaultTitle, site.seo.description],
    ...Object.entries(site.pages).map(([key, p]) => [`pages.${key}.seo`, p.seo.title, p.seo.description]),
    ...products.filter((p) => p.seo).map((p) => [`data/products.json (${p.slug}).seo`, p.seo!.title, p.seo!.description]),
  ] as const;
  for (const [where, title, description] of seoPages) {
    if (title.length > 60) warnings.push(`${where}: title is ${title.length} chars (aim for <= 60)`);
    if (description.length > 160) warnings.push(`${where}: description is ${description.length} chars (aim for <= 160)`);
  }

  // Live-site guard rails
  const samples = [
    ...testimonials.filter((t) => t.sample).map((t) => `testimonial "${t.name}"`),
    ...team.filter((t) => t.sample).map((t) => `team member "${t.name}"`),
    ...stats.filter((s) => s.sample).map((s) => `stat "${s.label}"`),
    ...certifications.filter((c) => c.sample).map((c) => `certification "${c.title}"`),
    ...clients.filter((c) => c.sample).map((c) => `client "${c.name}"`),
    ...facilities.filter((f) => f.sample).map((f) => `facility "${f.name}"`),
    ...jobs.filter((j) => j.sample).map((j) => `job "${j.title}"`),
  ];
  const allJson = JSON.stringify({ site, offices });
  const placeholders = [
    site.url.includes("example.com") && "url uses example.com",
    allJson.includes("@example.com") && "an email address uses example.com (site.json or data/offices.json)",
    allJson.includes("98765 4321") && "a phone number is a sample number (site.json or data/offices.json)",
    allJson.includes("919876543210") && "a link still uses the sample number (tel:/WhatsApp)",
    JSON.stringify(site.compliance).includes("XXXX") && "compliance.gstin / cin is a placeholder",
    /\(Sample\)/.test(site.business.legalName) && "business.legalName still says (Sample)",
  ].filter(Boolean) as string[];

  if (live) {
    for (const s of samples) errors.push(`Live site (demoBadge.enabled=false) still has sample ${s}. Replace it or remove it.`);
    for (const p of placeholders) errors.push(`Live site (demoBadge.enabled=false): ${p}.`);
    if (site.seo.noindex) warnings.push("Live site has seo.noindex=true: search engines will not index it.");
  } else if (samples.length || placeholders.length) {
    warnings.push(
      `Demo mode: ${samples.length} sample item(s) and ${placeholders.length} placeholder value(s) present. They become errors when demoBadge.enabled is false.`,
    );
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✖ ${e}`);
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`✔ Content is valid${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
