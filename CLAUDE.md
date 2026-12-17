# wt-corporate-corporate: Corporate, Industrial & B2B, "Corporate Trust"

A Web Tattva **foundation template**, created from [wt-base](https://github.com/Web-Tattva/wt-base). It covers the "Corporate, Industrial & B2B" family in the "Corporate Trust" style: white and slate layout, one calm brand colour plus a deep "band" colour, certifications and client wordmarks up front, CountUp stat counters, light CSS fades.

Signature moment: a clean corporate home with a **quality certifications strip** right under the hero and a **global presence map** (dotted world map, HQ pulse, arcs to markets drawn on scroll).

The demo is a fictional pharmaceutical manufacturer ("Vedanshi Lifesciences", Ahmedabad, INR price lines, exports to 30+ countries). Client sites and other niches are made by editing only `content/*.json`, `data/*.json`, `public/images/`, `public/downloads/` and the theme tokens.

Frontend only. Forms (contact, RFQ, job application) are UI-only with mock responses (see `src/lib/forms.ts`); file uploads are UI-only too (only name and size are kept). A backend will replace the data layer later.

Also read `AGENTS.md`: this project uses Next.js 16, which differs from older Next.js. Check `node_modules/next/dist/docs/` before using an API you are unsure of.

## Niches this template suits

Companies that sell to other businesses, governments or institutions, where the buyer checks **capability, certifications, capacity and references** before asking for a quote:

- Manufacturers: pharmaceuticals (demo), chemicals, plastics, steel, textiles, garments, packaging, furniture, machinery, electrical equipment, food processing, signboards.
- Industrial and B2B supply: industrial equipment suppliers, fabrication companies, building material suppliers, solar panel suppliers, any B2B supplier or service provider.
- Construction and engineering: construction companies, civil contractors, structural consultants, architects and engineering consultants (products = services/solutions, facilities = plant and machinery or offices).
- Services at company scale: logistics and transport, storage and warehousing, security agencies, waste management, software companies, IT service providers, cloud and hosting providers, renewable energy companies.
- Agri-industrial: poultry farms, fisheries (products = produce lines, facilities = farms, hatcheries, processing units).

Not a good fit: consumer shops with a cart, local service visits priced by quantity (use `wt-services-*`), clinics, restaurants.

For services businesses, rename the copy ("Solutions", "Services") in `site.json` `nav`, `pages.products` and `ui.products`; leave `price`/`moq` out of `data/products.json` (both optional) and keep the spec tables for capabilities ("Capacity", "Turnaround", "Standards").

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (Radix, used only where needed: form checkbox and labels) · next/font · zod 4 · react-hook-form · Lenis (optional) · pnpm. **No animation library**: motion is CSS only (plus a tiny `CountUp` client component).

## Rules (do not break these)

1. **No business text inside components.** Every word a visitor can read comes from JSON:
   - `content/site.json`: business info, contact, nav, footer, SEO, compliance (GSTIN, CIN), feature flags, theme preset, top bar, section copy (`blocks`), page copy and section order (`pages`), and UI microcopy (`ui`).
   - `content/legal.json`: legal page templates with `{{placeholders}}`.
   - `data/*.json`: lists (see "JSON files to edit" below).
   - If you need a new string, add it to the JSON **and** to the zod schema in `src/lib/schema.ts`, then pass it in as a prop.
2. **All data access goes through `src/lib/data.ts`.** Pages and components never import JSON files and never `fetch` content. `data.ts` is server-only. Form submission is `submitForm({ kind, input }, endpoint)` in the client-safe `src/lib/forms.ts` (`kind`: `contact` | `rfq` | `application`). Keep these functions async with stable return types: the backend will swap their bodies, not their signatures.
3. **Every content file has a strict zod schema** in `src/lib/schema.ts`. Unknown keys are errors. When you add a field, update the schema, the JSON, and (if needed) `scripts/validate-content.ts`. `pnpm validate` must pass.
4. **Keep the template generic within its family.** Nothing pharma-specific in components: pharma exists only in the JSON, images and PDFs.
5. **Visual values live in `src/theme/tokens.ts`** (colours, presets, radius, shadow, spacing) and `src/theme/fonts.ts`. Do not hard-code colours in components; use the Tailwind utilities from `src/app/globals.css` (`bg-primary`, `bg-band`, `text-highlight`, `bg-surface`, `py-section`, `max-w-site`, `font-heading`...).
6. **Static-export safe.** No cookies/headers/request-time APIs, no server actions, no API routes, no `next.config` redirects/rewrites/headers. Every dynamic route has `generateStaticParams` and `dynamicParams = false`. Query strings (`/rfq?product=`, `/careers?role=`) are read on the client only.
7. **Performance budget.** Lighthouse mobile performance 85+ (90+ with `features.lite`), and keep it there:
   - Motion is CSS only. `<Reveal>` is a server `div` with a CSS scroll-driven animation (`animation-timeline: view()`), off under `lite` and `prefers-reduced-motion`. Never put it on above-the-fold content. The presence-map arcs and HQ pulse are CSS too, under the same switches.
   - The world map is one static SVG used as a CSS mask (`public/images/world-dots.svg`), not thousands of DOM nodes. Markers are HTML positioned in %.
   - Heavy effects go through `<HeavyEffect>` (`src/components/motion/heavy-effect.tsx`). This demo uses none.
   - No `backdrop-blur` on fixed/sticky elements. Images are WebP (`pnpm images`). Maps load on click (`MapEmbed`).
   - Keep Radix, zod and react-hook-form off pages that do not have a form. Do not re-export client components from `src/components/primitives/index.ts`. Never export constants from a `"use client"` file for server code. Only the active font pairing is imported.
8. **Accessibility.** One `<h1>` per page (HeroSection or PageHeader). Icons are decorative unless given a `label`. Interactive elements are at least 40px tall. External links open in a new tab and include `ui.externalLinkSuffix`. Spec tables are real `<table>`s with a caption. The presence map has a text list of every location next to it.
9. **Honest content.** Placeholder testimonials, team, stats, facilities, certifications, clients and jobs carry `"sample": true` and show a visible "Sample" badge. Sample reviews are never emitted as structured data, and no AggregateRating is emitted. Demo PDFs in `public/downloads/` say "SAMPLE DOCUMENT". `pnpm validate` blocks a live site (`demoBadge.enabled: false`) that still has sample items, example.com addresses, the sample phone number, `XXXX`/zero-padded GSTIN/CIN or "(Sample)" in the legal name.

## Switching the colour preset and font pairing

- **Colour:** `content/site.json` → `theme.colorPreset`:
  - `"navy"` (default): pharma, chemicals, IT and software, cloud/hosting, electrical equipment, B2B suppliers, warehousing.
  - `"emerald"`: renewable energy, solar, food processing, poultry, fisheries, waste management, packaging, textiles.
  - `"steel"` (graphite + amber): construction, civil contractors, steel, fabrication, machinery, industrial equipment, logistics, security agencies, signboards.
  Presets live in `COLOR_PRESETS` in `src/theme/tokens.ts`; each overrides only the brand tokens (`primary`, `ring`, `accent`, `highlight`, `surface`, `band*`) and the share-image colours. To add one, add its name to `COLOR_PRESET_NAMES` in `src/theme/presets.ts` and its overrides to `COLOR_PRESETS`, then check AA contrast for `primary-foreground` on `primary` and `band-foreground` on `band`, in light and dark.
- **Fonts:** change the one import in `src/theme/fonts.ts`:
  - `./font-pairings/corporate` (default): IBM Plex Sans headings + Inter body.
  - `./font-pairings/classic`: Source Serif 4 headings + Source Sans 3 body (consultancies, architects, older family firms).
  It is an import and not a site.json value on purpose: next/font preloads every font a module imports.

## Sections

Every section is a component in `src/components/sections/` that takes data and copy as props; none reads data itself. Each page lists its sections, in order, in `content/site.json` → `pages.<page>.sections`. Reorder or remove keys there; `SectionList` (`sections/registry.tsx`) renders them and alternates white/surface backgrounds by position. Sections with no data render nothing. Each section's wrapper gets `id="section-<key>"`.

All sections accept `SectionBaseProps`: `tone?: "default" | "surface"` and `id: string` (heading id for `aria-labelledby`). `SectionCopy` is `{ eyebrow?, title, subtitle? }` from `site.json` → `blocks.<key>`. `ViewAllLink` is `{ label, href }`.

### Shared sections (allowed on every page)

Built with data by `sharedSections({ product? })` in `registry.tsx`. On a product page, `reviews` and `faq` filter to that product (falling back to all).

| Key | Component | Props (besides tone, id) | Data |
| --- | --- | --- | --- |
| `trustBadges` | `TrustBadges` | `copy`, `badges` | `data/trust-badges.json` |
| `certifications` | `CertificationsStrip` (badges row) | `copy`, `certifications`, `sampleLabel` | `data/certifications.json` |
| `clients` | `ClientLogos` (wordmark row) | `copy`, `clients`, `sampleLabel` | `data/clients.json` |
| `products` | `ProductsSection` (featured cards, up to 8) | `copy`, `products`, `categories`, `viewLabel`, `viewAll?` | `data/products.json` (`featured`) |
| `categories` | `CategoriesSection` | `copy`, `categories`, `counts`, `countLabel` | `data/product-categories.json` |
| `industries` | `IndustriesSection` | `copy?`, `industries`, `detailed?`, `viewAll?` | `data/industries.json` |
| `stats` | `StatsSection` (CountUp band) | `copy`, `stats`, `locale`, `sampleLabel` | `data/stats.json` |
| `presence` | `PresenceSection` → `PresenceMap` | `copy`, `locations`, `labels` | `data/locations.json` |
| `facilities` | `FacilitiesSection` (cards) | `copy`, `facilities`, `sampleLabel`, `limit?`, `viewAll?` | `data/facilities.json` |
| `process` | `ProcessSteps` | `copy`, `steps` | `data/process.json` |
| `documents` | `DocumentsSection` (download cards) | `copy`, `documents`, `labels` | `data/documents.json` |
| `reviews` | `ReviewsSection` (limit 3) | `copy?`, `reviews`, `sampleLabel`, `limit?`, `viewAll?`, `productNames?` | `data/testimonials.json` |
| `faq` | `FaqSection` (limit 6, 4 on a product) | `copy?`, `faqs`, `limit?`, `viewAll?` | `data/faqs.json` |
| `team` | `TeamSection` (leadership) | `copy`, `team`, `sampleLabel` | `data/team.json` |
| `cta` | `CtaSection` | `copy` (title, subtitle, primary/secondary links), `externalLabel` | `site.json` → `blocks.cta` |

### Page-only sections

| Page (`pages.…`) | Keys | Component |
| --- | --- | --- |
| `home` | `hero` | `HeroSection`: `hero` (badge, title, subtitle, CTAs, points, image, image card), `externalLabel` |
| `about` | `story`, `timeline`, `values` | `FeatureBlockSection` (`block`: eyebrow, title, paragraphs, points, image), `TimelineSection` (`copy`, `entries`), `ValuesSection` (`copy`, `items`) |
| `products` | `productIndex` | `ProductIndex` (`categories`, `products`, `labels`): sticky category chips + grouped cards, groups have `id=<category slug>` |
| `products.detail` | `detail`, `related` | `ProductDetail` (`product`, `category?`, `industries`, `labels`, `documentLabels`, `specsNote?`, `quoteHref`, `whatsappHref`, `externalLabel`), `ProductsSection` (same category) |
| `industries` | `industryList` | `IndustriesSection detailed` (each industry with offerings, anchor ids) |
| `infrastructure` | `facilityList` | `FacilityList` (`facilities`, `labels`, `sampleLabel`, `heading`): alternating image rows with spec tables |
| `quality` | `qualityPolicy`, `certificationGrid` | `FeatureBlockSection`, `CertificationGrid` (`copy`, `certifications`, `labels`, `documentLabels`, `sampleLabel`) |
| `clients` | `clientWall` | `ClientWall` (`copy`, `clients`, `sampleLabel`): wordmarks grouped by sector |
| `careers` | `perks`, `openings`, `apply` | `PerksSection` (`copy`, `items`, `image?`), `JobList` (`copy`, `jobs`, `labels`, `sampleLabel`; native `<details>`), `ApplySection` (`id="apply"`) → `ApplicationForm` |
| `rfq` | `rfqForm` | `RfqSection` (`copy`, `form`, `aside`) → `RfqForm` |
| `contact` | `contactMain`, `offices`, `map` | `ContactMain` (`site`, `services` = product names, `privacyHref`), `OfficesSection` (`copy`, `offices`, `labels`), `MapSection` (click-to-load embed) |

Current demo orders:
- home: hero, certifications, categories, products, stats, facilities, industries, presence, clients, reviews, cta
- about: story, stats, timeline, team, values, cta · products: productIndex, documents, faq, cta · product detail: detail, related, cta
- industries: industryList, clients, cta · infrastructure: facilityList, stats, process, cta · quality: qualityPolicy, certificationGrid, process, documents, cta
- clients: clientWall, stats, reviews, presence, cta · careers: perks, openings, apply · rfq: rfqForm, certifications, faq · contact: contactMain, offices, map, presence

To add a section: build the component with props, add its key to `SHARED_SECTION_KEYS` or `PAGE_SECTION_KEYS` in `schema.ts`, add its copy to `blocks` (schema + JSON), and register a render function in `sharedSections()` or in the page.

### Family UI blocks (`src/components/features/`)

| Component | What it does | Props |
| --- | --- | --- |
| `SpecTable` | Accessible two-column spec table (`<table>` + caption), zebra rows, wraps long values. | `rows` ({label, value}[]), `caption`, `showCaption?` |
| `DocumentCard` | Downloadable brochure/certificate card: icon, title, description, "PDF · 1 page · 120 KB", download link. | `document`, `labels` |
| `CertificationsStrip` / `CertificationGrid` | Certification badges (row) and full cards with issuer, scope, valid-until and certificate download. | see sections |
| `StatsSection` + `CountUp` | Animated stat counters on the band colour (final values under lite / reduced motion / no JS). | see sections |
| `PresenceMap` | Global presence map: dotted world SVG mask, HQ/plant/office/market markers placed by `geo` (equirectangular, x = lng + 180, y = 84 − lat on a 360×142 box), arcs from HQ drawn on scroll, HQ pulse. `MarkerSwatch` for the legend. | `locations`, `label` |
| `ClientLogos` / `ClientWall` | Client logo wall as text wordmarks (swap for logo images per client). | see sections |
| `RfqForm` | 3-step request for quotation (products → requirement + attachments → company details), `?product=<slug>` preselects, mock reference like `RFQ-AB12C`. | `groups`, `copy`, `upload`, `privacy`, `endpoint` |
| `FileDrop` | Drag-and-drop / click file picker for react-hook-form: checks type, size and count, lists files with remove buttons, keeps only `{name, size}`. | `control`, `name`, `label`, `accept`, `maxSizeMb`, `maxFiles`, `labels`, `errorMessages` |
| `ApplicationForm` | Job application with CV upload, `?role=<slug>` preselects. | `roles`, `copy`, `upload`, `privacy`, `endpoint` |

## Pages and routes

`/` · `/about/` · `/products/` · `/products/<slug>/` · `/industries/` · `/infrastructure/` · `/quality/` · `/clients/` · `/careers/` · `/rfq/` · `/contact/` · `/legal/<slug>/` · 404. Helpers in `src/lib/routes.ts`: `productPath`, `rfqPath(slug?)`, `applyPath(job)`.

## JSON files to edit when adapting to a new niche

| File | What to change |
| --- | --- |
| `content/site.json` | `business` (name, legalName, category, description, foundedYear), `contact`, `nav`, `footer`, `seo`, `topBar`, `theme.colorPreset`, `features`, `compliance` (gstin, cin), `forms.upload` (allowed file types, size), `blocks` (section headings), `pages` (copy + section order), `ui.products`/`ui.rfq`/`ui.presence` labels |
| `content/legal.json` | Usually unchanged; review refund/shipping wording for B2B terms |
| `data/product-categories.json` | Product lines: slug, name, summary, icon |
| `data/products.json` | Products/solutions: slug, name, category, subtitle, summary, description, image, `specs`, applications, packaging, highlights, optional `price`/`moq`, `brochure` (PDF in `public/downloads/`), industries, featured, seo |
| `data/industries.json` | Industries served: slug, name, summary, icon, offerings |
| `data/facilities.json` | Plants/units: slug, name, location, image, summary, specs, equipment, `certifiedBy` (titles from certifications.json) |
| `data/certifications.json` | Title, issuer, detail, scope, validUntil, icon, optional `certificate` PDF |
| `data/clients.json` | Client wordmarks: name, sector, country |
| `data/locations.json` | Presence map: name, `kind` (hq, plant, office, market), region, detail, `geo`, `labelSide`, `showLabel` |
| `data/offices.json` | Offices and plants for the contact page (name, kind, address, phone, email, hours, geo) |
| `data/documents.json` | Company profile, product list, policies (PDF in `public/downloads/`) |
| `data/timeline.json`, `data/team.json` | About page milestones and leadership |
| `data/jobs.json` | Openings: slug, title, department, location, type, experience, summary, responsibilities, requirements |
| `data/stats.json`, `data/trust-badges.json`, `data/process.json` | Counters, trust row, "how we work" steps |
| `data/testimonials.json`, `data/faqs.json` | Buyer quotes (role, company, optional product) and FAQs (`products` tags) |
| `public/images/`, `public/downloads/`, `src/app/icon.svg` | Photos (WebP, ≤ ~200 KB, see `images.md`), PDFs, favicon |
| `src/theme/tokens.ts`, `src/theme/fonts.ts` | Only if the three presets and two pairings are not enough |

Icons are referenced by key; add missing lucide icons to `src/components/primitives/icon-names.ts` and `icon-registry.ts`. Set `business.category` (see `src/lib/seo/categories.ts`, e.g. `manufacturer`, `b2b-supplier`, `logistics`, `software-company`, `construction-company`) so JSON-LD uses the right schema.org type.

## Map of the code

```
content/site.json          business + page copy/order + blocks + UI strings + flags
content/legal.json         privacy / terms / refund / shipping templates ({{placeholders}})
data/*.json                products, categories, industries, facilities, certifications, clients, locations, offices, ...
public/images/             WebP images + world-dots.svg (map mask); public/downloads/ sample PDFs
scripts/validate-content.ts  `pnpm validate`: schemas + cross-file checks (slugs, categories, links, images, PDFs, live guard rails)
src/lib/schema.ts          zod schemas + types; SHARED_SECTION_KEYS / PAGE_SECTION_KEYS
src/lib/data.ts            data access layer, server-only
src/lib/forms.ts           client-safe submitForm({ kind: "contact" | "rfq" | "application", input }, endpoint)
src/lib/routes.ts          static routes, productPath, rfqPath, applyPath
src/lib/seo/               metadata, JSON-LD (Corporation/Organization, FAQ, breadcrumbs)
src/theme/                 tokens.ts (tokens + COLOR_PRESETS), presets.ts, fonts.ts + font-pairings/
src/components/sections/   all sections + registry.tsx (SectionList, sharedSections)
src/components/features/   spec table, document card, presence map, CountUp, file drop, RFQ form, application form, contact form, map embed, WhatsApp...
src/components/motion/     Reveal (CSS), HeavyEffect, MotionProvider (lite flag), SmoothScrollProvider
src/components/layout/     Header (top bar, nav from xl, Popover mobile menu), Footer (GSTIN, CIN)
```

## Commands

```bash
pnpm dev          # local dev server
pnpm validate     # validate all content (runs before build)
pnpm check        # validate + lint + typecheck
pnpm build        # validate + static export to out/
pnpm preview      # serve out/ locally (after build)
pnpm images       # convert public/images/*.jpg|png to optimised WebP
```

Before you finish any change: `pnpm check && pnpm build` must pass. Test at 360px width with no console errors.

## Feature flags (content/site.json)

| Flag | Effect |
| --- | --- |
| `features.lite` | No reveal animations, no map arcs/pulse, no smooth scroll, no heavy effects. Fastest site. |
| `features.smoothScroll` | Lenis smooth scrolling (off by default). |
| `features.topBar` | Navy bar above the header with the claim, hours, phone and email (text in `topBar`). |
| `features.whatsappButton` | Floating WhatsApp button with `contact.whatsappMessage`; product pages add a "WhatsApp about this product" link. |
| `features.themeToggle` | Light/dark switch (off by default). |
| `theme.colorPreset` | `navy` / `emerald` / `steel`. |
| `demoBadge.enabled` | Demo pill. **false = live client site** (stricter validation). |
| `compliance.cookieNotice`, `compliance.legalPages.*` | Cookie notice; which legal pages exist. |
| `seo.noindex` | Keep out of search engines (demos). |
| `forms.endpoint` | Empty = mock responses. An https URL = forms POST JSON there (file metadata only; real uploads need the backend). |

## Measured performance (Lighthouse, mobile, local static build)

Product page 93, RFQ 83, home 69–72 (lite 69–79). Accessibility and Best Practices 100, CLS 0, LCP ≈ 2.3 s on home. SEO shows ~69 only because the demo is `noindex`. Measured on a machine at ~80% CPU from other builds, so Total Blocking Time swung between 0.8 s and 3.2 s run to run; re-measure on a quiet machine. The home page is long (11 sections) and is the page to trim first if a client needs a higher score: drop `facilities` or `presence` from `pages.home.sections`, or turn on `features.lite`.

## Making a client site from this template

1. Create the repo: `gh repo create Web-Tattva/<client> --template Web-Tattva/wt-corporate-corporate --public --clone`, then `pnpm install`.
2. Replace `content/site.json` and `data/*.json` with the client's details (table above), the images (`images.md`) and the PDFs. Remove or replace every `"sample": true` item.
3. Set `url`, `seo.noindex: false`, `demoBadge.enabled: false`, the real GSTIN/CIN, check `compliance`. Have the client review the legal text: it is a generic starting point, not legal advice.
4. `pnpm build` (validation refuses placeholders on a live site), then deploy `out/`.
