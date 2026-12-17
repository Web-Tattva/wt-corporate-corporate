# wt-corporate-corporate

Web Tattva foundation template for **Corporate, Industrial & B2B** companies in the **Corporate Trust** style: white and slate layout, one calm brand colour with a deep navy band, certifications and client wordmarks up front, CountUp stat counters and light CSS fades.

Created from [wt-base](https://github.com/Web-Tattva/wt-base). The demo is a fictional pharmaceutical manufacturer in Ahmedabad ("Vedanshi Lifesciences") with INR price lines and export markets. To make a site for another niche or client (construction, logistics, steel, IT services, packaging, solar...), edit only `content/*.json`, `data/*.json`, the images, the PDFs and (optionally) the theme preset.

| Desktop | Mobile (360px) |
| --- | --- |
| ![Home page on desktop: top bar, corporate hero with plant photo and WHO-GMP card](docs/screenshots/desktop-home.png) | ![Home page at 360px wide](docs/screenshots/mobile-home.png) |

**Key interaction: request for quotation** opened from a product page (`/rfq?product=paracetamol-tablets`): the product is preselected in step 1 of the 3-step RFQ, with file upload in step 2.

![RFQ form step 1 with one product checked and the quotation aside](docs/screenshots/rfq-form.png)

## What's inside

- **Pages:** Home, About (story, timeline, leadership, values), Products index (sticky category chips), Product detail (spec table, brochure download, price/MOQ, RFQ and WhatsApp CTAs), Industries served, Infrastructure (plants with specs), Quality & Certifications (certificate downloads), Clients, Careers (openings + apply with CV upload), Request a Quote (3 steps with file upload), Contact (multiple offices and plants), legal pages, 404.
- **Family blocks:** spec tables, downloadable brochure cards, certification badges and grid, animated stat counters, global presence map (dotted world map, HQ pulse, arcs on scroll), client logo wall, drag-and-drop file picker.
- **Reorderable sections:** each page's sections and their order come from `content/site.json` → `pages.<page>.sections`.
- **Looks:** 3 colour presets (`theme.colorPreset`: navy, emerald, steel) and 2 font pairings (corporate, classic).
- **Forms:** UI only, with mock responses (a reference number) until `forms.endpoint` is set. Files are checked in the browser and never uploaded in the demo.
- **Speed:** no animation library; reveals, map arcs and pulse are CSS and switch off with `features.lite` and `prefers-reduced-motion`.

Lighthouse (mobile, local static build, busy machine): product page 93, RFQ 83, home 69–72 (lite 69–79). Accessibility and Best Practices 100, CLS 0. SEO is lower only because the demo is `noindex`. See [CLAUDE.md](CLAUDE.md#measured-performance-lighthouse-mobile-local-static-build).

## Quick start

```bash
gh repo create Web-Tattva/<new-repo> --template Web-Tattva/wt-corporate-corporate --public --clone
cd <new-repo>
pnpm install
pnpm dev
```

Then edit the JSON files listed in [CLAUDE.md](CLAUDE.md#json-files-to-edit-when-adapting-to-a-new-niche) and run `pnpm check && pnpm build`. The build output in `out/` runs on Vercel or any static host.

Requirements: Node.js 22+, pnpm (`corepack enable`).

## Docs

- [CLAUDE.md](CLAUDE.md): rules, which niches this template suits, how to switch colour and font presets, every section with its props, the JSON files to edit, go-live steps.
- [images.md](images.md): every image with a prompt to regenerate or re-source it.
- [docs/CREDITS.md](docs/CREDITS.md): photo sources and licences.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm validate` | Validate all content (also runs before every build) |
| `pnpm check` | validate + lint + typecheck |
| `pnpm build` | Validate, then static export to `out/` |
| `pnpm preview` | Serve `out/` locally after a build |
| `pnpm images` | Convert JPG/PNG in `public/images` to optimised WebP |

## Credits

Photos: Pexels (see [docs/CREDITS.md](docs/CREDITS.md)). World map dots: generated from Natural Earth (public domain). Brand icons: [Simple Icons](https://simpleicons.org) (CC0-1.0) and [Bootstrap Icons](https://icons.getbootstrap.com) (MIT). UI icons: [Lucide](https://lucide.dev) (ISC). Fonts: IBM Plex Sans, Inter, Source Serif 4, Source Sans 3 (SIL OFL).
