/**
 * zod schemas for every content file (content/*.json, data/*.json) and for form input.
 *
 * - Objects are strict: an unknown or misspelled key is an error, not silently ignored.
 * - `pnpm validate` (scripts/validate-content.ts) runs these plus cross-file checks.
 * - src/lib/data.ts parses with these too, so `pnpm build` fails on invalid content.
 *
 * This file is imported by client components (contact form), so keep it free of
 * heavy imports: only zod and plain string lists.
 */
import { z } from "zod";

import { ICON_NAMES } from "@/components/primitives/icon-names";
import { BUSINESS_CATEGORIES } from "@/lib/seo/categories";
import { COLOR_PRESET_NAMES } from "@/theme/presets";

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

export const text = z.string().trim().min(1, "Must not be empty");

/** Internal path ("/about"), in-page anchor ("#contact"), or absolute http(s)/mailto/tel URL. */
export const href = text.refine(
  (v) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(v),
  "Must start with '/', '#', 'https://', 'http://', 'mailto:' or 'tel:'",
);

/** Image path in /public (starts with "/") or an absolute https URL. */
export const imageSrc = text.refine(
  (v) => /^(\/(?!\/)|https:\/\/)/.test(v),
  "Must be a /public path (starting with '/') or an https:// URL",
);

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24h HH:MM, e.g. 09:30");

export const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const daySchema = z.enum(DAYS);

export const iconName = z.enum(ICON_NAMES);

export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "youtube",
  "whatsapp",
  "x",
  "linkedin",
  "pinterest",
  "google",
  "threads",
  "telegram",
] as const;

export const linkSchema = z.strictObject({
  label: text,
  href,
});

export const imageSchema = z.strictObject({
  src: imageSrc,
  alt: z.string().trim(), // "" is allowed for purely decorative images
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Optional tiny base64 placeholder. If omitted, a neutral shimmer is used. */
  blurDataURL: z.string().startsWith("data:image/").optional(),
});

export const sectionCopySchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  subtitle: text.optional(),
});

export const pageSeoSchema = z.strictObject({
  title: text,
  description: text.max(300),
});

const pageHeaderSchema = z.strictObject({
  title: text,
  subtitle: text.optional(),
});

/* -------------------------------------------------------------------------- */
/* content/site.json                                                          */
/* -------------------------------------------------------------------------- */

const addressSchema = z.strictObject({
  street: text,
  locality: z.string().trim(), // area / neighbourhood, may be ""
  city: text,
  region: text, // state / province
  postalCode: text,
  country: text,
  countryCode: z.string().regex(/^[A-Z]{2}$/, "ISO 3166-1 alpha-2, e.g. IN"),
});

const hoursSchema = z.strictObject({
  days: z.array(daySchema).min(1),
  opens: time24,
  closes: time24,
});

const uiSchema = z.strictObject({
  skipToContent: text,
  home: text,
  openMenu: text,
  closeMenu: text,
  close: text,
  breadcrumb: text,
  menuTitle: text,
  toggleTheme: text,
  callNow: text,
  whatsapp: text,
  whatsappAria: text,
  email: text,
  getDirections: text,
  learnMore: text,
  viewAll: text,
  sampleBadge: text,
  externalLinkSuffix: text,
  contactInfo: z.strictObject({
    phone: text,
    email: text,
    address: text,
    hours: text,
    closed: text,
  }),
  days: z.strictObject({
    Mo: text,
    Tu: text,
    We: text,
    Th: text,
    Fr: text,
    Sa: text,
    Su: text,
  }),
  map: z.strictObject({
    load: text,
    note: text,
    iframeTitle: text,
  }),
  video: z.strictObject({
    play: text,
  }),
  cookie: z.strictObject({
    message: text,
    accept: text,
    decline: text,
    policyLink: text,
  }),
  form: z.strictObject({
    labels: z.strictObject({
      name: text,
      phone: text,
      email: text,
      service: text,
      message: text,
      consent: text,
    }),
    placeholders: z.strictObject({
      name: z.string(),
      phone: z.string(),
      email: z.string(),
      message: z.string(),
    }),
    optional: text,
    selectService: text,
    submit: text,
    submitting: text,
    successTitle: text,
    successMessage: text,
    errorMessage: text,
    errors: z.strictObject({
      required: text,
      invalidEmail: text,
      invalidPhone: text,
      invalidUrl: text,
      tooShort: text,
      tooLong: text,
      consent: text,
      selectOne: text,
      fileRequired: text,
      /** {size} = max size in MB. */
      fileTooLarge: text,
      /** {types} = accepted extensions. */
      fileType: text,
      /** {count} = max number of files. */
      tooManyFiles: text,
    }),
  }),
  /** File picker (RFQ drawings, CV upload). UI only: files never leave the browser in the demo. */
  upload: z.strictObject({
    /** {types} {size} */
    hint: text,
    choose: text,
    drop: text,
    remove: text,
    /** Shown under the list: files are not uploaded in demo mode. */
    demoNote: text,
  }),
  footer: z.strictObject({
    contact: text,
    legal: text,
    followUs: text,
    gstin: text,
    cin: text,
  }),
  legal: z.strictObject({
    lastUpdated: text,
  }),
  notFound: z.strictObject({
    code: text,
    title: text,
    message: text,
    cta: text,
  }),
  products: z.strictObject({
    /** Label of the category chip row (aria-label). */
    categoriesLabel: text,
    /** {count} */
    productCount: text,
    viewProduct: text,
    specsTitle: text,
    specsCaption: text,
    applicationsTitle: text,
    packagingTitle: text,
    highlightsTitle: text,
    brochureTitle: text,
    requestQuote: text,
    enquireWhatsApp: text,
    relatedTitle: text,
    backToProducts: text,
    industriesTitle: text,
    price: text,
    moq: text,
    priceNote: text,
  }),
  documents: z.strictObject({
    download: text,
    /** {count} */
    pages: text,
    pdf: text,
  }),
  presence: z.strictObject({
    mapLabel: text,
    legend: z.strictObject({
      hq: text,
      plant: text,
      office: text,
      market: text,
    }),
    /** {count} */
    countries: text,
  }),
  facilities: z.strictObject({
    certifiedBy: text,
    equipment: text,
  }),
  certifications: z.strictObject({
    issuer: text,
    scope: text,
    validUntil: text,
    viewCertificate: text,
  }),
  careers: z.strictObject({
    department: text,
    location: text,
    type: text,
    experience: text,
    posted: text,
    responsibilities: text,
    requirements: text,
    details: text,
    apply: text,
    noOpenings: text,
  }),
  rfq: z.strictObject({
    steps: z.array(text).length(3),
    /** {current} {total} */
    stepOf: text,
    next: text,
    back: text,
    labels: z.strictObject({
      organisation: text,
      designation: text,
      country: text,
      products: text,
      quantity: text,
      destination: text,
      timeline: text,
      requirements: text,
      attachments: text,
    }),
    placeholders: z.strictObject({
      organisation: z.string(),
      quantity: z.string(),
      destination: z.string(),
      requirements: z.string(),
    }),
    selectCountry: text,
    selectTimeline: text,
    countries: z.array(text).min(1),
    timelines: z.array(text).min(1),
    submit: text,
    submitting: text,
    successTitle: text,
    /** {reference} {name} */
    successMessage: text,
    referenceLabel: text,
    startOver: text,
  }),
  application: z.strictObject({
    labels: z.strictObject({
      role: text,
      experience: text,
      linkedin: text,
      note: text,
      resume: text,
    }),
    placeholders: z.strictObject({
      experience: z.string(),
      linkedin: z.string(),
      note: z.string(),
    }),
    selectRole: text,
    /** Role option for candidates with no matching opening. */
    generalRole: text,
    submit: text,
    submitting: text,
    successTitle: text,
    /** {reference} {name} */
    successMessage: text,
  }),
});

/* Section keys. Each page lists the sections it renders, in order, in site.json
 * (pages.<page>.sections). Shared sections can appear on any page; page sections only
 * on their own page. See src/components/sections/registry.tsx. */
export const SHARED_SECTION_KEYS = [
  "trustBadges",
  "certifications",
  "clients",
  "products",
  "categories",
  "industries",
  "stats",
  "presence",
  "facilities",
  "process",
  "documents",
  "reviews",
  "faq",
  "team",
  "cta",
] as const;
export type SharedSectionKey = (typeof SHARED_SECTION_KEYS)[number];

export const PAGE_SECTION_KEYS = {
  home: ["hero"],
  about: ["story", "timeline", "values"],
  products: ["productIndex"],
  productDetail: ["detail", "related"],
  industries: ["industryList"],
  infrastructure: ["facilityList"],
  quality: ["qualityPolicy", "certificationGrid"],
  clients: ["clientWall"],
  careers: ["perks", "openings", "apply"],
  rfq: ["rfqForm"],
  contact: ["contactMain", "offices", "map"],
} as const satisfies Record<string, readonly string[]>;
export type PageSectionsKey = keyof typeof PAGE_SECTION_KEYS;
export type SectionKeyFor<P extends PageSectionsKey> =
  | SharedSectionKey
  | (typeof PAGE_SECTION_KEYS)[P][number];

/** Ordered, unique list of section keys allowed on page P. */
function sectionsFor<P extends PageSectionsKey>(page: P) {
  const allowed = [...SHARED_SECTION_KEYS, ...PAGE_SECTION_KEYS[page]] as unknown as [
    SectionKeyFor<P>,
    ...SectionKeyFor<P>[],
  ];
  return z
    .array(z.enum(allowed))
    .min(1)
    .refine((keys) => new Set(keys).size === keys.length, "Each section may appear only once per page");
}

const iconItemSchema = z.strictObject({ icon: iconName, title: text, description: text });

/** A titled block of copy with paragraphs, an optional image and ticked points. */
const featureBlockSchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  paragraphs: z.array(text).min(1),
  points: z.array(text).max(8).optional(),
  image: imageSchema.optional(),
});

const pagesSchema = z.strictObject({
  home: z.strictObject({
    seo: pageSeoSchema,
    sections: sectionsFor("home"),
    hero: z.strictObject({
      eyebrow: text.optional(),
      title: text,
      subtitle: text,
      primaryCta: linkSchema,
      secondaryCta: linkSchema.optional(),
      highlights: z.array(text).max(4),
      /** Photo beside the headline (the LCP image: keep it a small WebP). */
      image: imageSchema.optional(),
      /** Small credential card over the photo, e.g. "WHO-GMP certified plant". */
      badge: z.strictObject({ title: text, detail: text.optional() }).optional(),
    }),
  }),
  about: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("about"),
    story: featureBlockSchema,
    timeline: sectionCopySchema,
    values: sectionCopySchema.extend({ items: z.array(iconItemSchema).max(6) }),
  }),
  products: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("products"),
    detail: z.strictObject({
      sections: sectionsFor("productDetail"),
      /** Small note under the spec table, e.g. "Specifications are indicative...". */
      specsNote: text.optional(),
      ctaTitle: text,
      ctaSubtitle: text.optional(),
    }),
  }),
  industries: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("industries"),
  }),
  infrastructure: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("infrastructure"),
  }),
  quality: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("quality"),
    policy: featureBlockSchema,
    certificationGrid: sectionCopySchema,
  }),
  clients: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("clients"),
    clientWall: sectionCopySchema,
  }),
  careers: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("careers"),
    perks: sectionCopySchema.extend({ items: z.array(iconItemSchema).max(8), image: imageSchema.optional() }),
    openings: sectionCopySchema,
    apply: sectionCopySchema,
  }),
  rfq: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("rfq"),
    form: sectionCopySchema,
    asideTitle: text,
    asidePoints: z.array(text).max(6),
  }),
  contact: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("contact"),
    form: sectionCopySchema,
    info: sectionCopySchema,
    offices: sectionCopySchema,
    map: sectionCopySchema,
  }),
});

/** Copy for shared sections, used on every page that lists them. */
const blocksSchema = z.strictObject({
  trustBadges: sectionCopySchema,
  certifications: sectionCopySchema,
  clients: sectionCopySchema,
  products: sectionCopySchema,
  categories: sectionCopySchema,
  industries: sectionCopySchema,
  stats: sectionCopySchema,
  presence: sectionCopySchema,
  facilities: sectionCopySchema,
  process: sectionCopySchema,
  documents: sectionCopySchema,
  reviews: sectionCopySchema,
  faq: sectionCopySchema,
  team: sectionCopySchema,
  cta: z.strictObject({
    title: text,
    subtitle: text.optional(),
    primary: linkSchema,
    secondary: linkSchema.optional(),
  }),
});

export const siteSchema = z.strictObject({
  /** Canonical production origin, no trailing slash. Used for canonical URLs, sitemap, OG. */
  url: z
    .url({ protocol: /^https?$/ })
    .refine((v) => !v.endsWith("/"), "No trailing slash, e.g. https://example.com"),
  /** BCP 47 locale for <html lang> and Open Graph, e.g. en-IN. */
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "e.g. en or en-IN"),
  business: z.strictObject({
    name: text,
    legalName: text,
    tagline: text,
    description: text.max(500),
    category: z.enum(BUSINESS_CATEGORIES),
    /** Optional schema.org type override, e.g. "Corporation". Wins over the category mapping. */
    schemaType: text.optional(),
    foundedYear: z.number().int().min(1800).max(2100).optional(),
    /** schema.org priceRange, e.g. "₹₹" */
    priceRange: text.optional(),
    /** Optional logo. If omitted, the business name is shown as text. */
    logo: imageSchema.optional(),
  }),
  contact: z.strictObject({
    /** Display format, e.g. "+91 98765 43210". tel: link is derived from it. */
    phone: text.regex(/^\+?[\d\s\-()]{7,20}$/, "Digits, spaces, +, -, ( ) only"),
    /** Digits only with country code, no +, e.g. 919876543210. */
    whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only incl. country code, no +"),
    /** Prefilled WhatsApp message. {name} is replaced with the business name. */
    whatsappMessage: text,
    email: z.email(),
    address: addressSchema,
    geo: z.strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    hours: z.array(hoursSchema),
    /** Optional free text under the hours. */
    hoursNote: text.optional(),
  }),
  social: z.array(
    z.strictObject({
      platform: z.enum(SOCIAL_PLATFORMS),
      url: z.url({ protocol: /^https$/ }),
      label: text,
    }),
  ),
  youtube: z.strictObject({
    channelUrl: z.url({ protocol: /^https$/ }).optional(),
    featuredVideoId: z
      .string()
      .regex(/^[\w-]{11}$/, "11-character YouTube video id")
      .optional(),
    featuredVideoTitle: text.optional(),
  }),
  nav: z.strictObject({
    main: z.array(linkSchema).min(1).max(8),
    cta: linkSchema,
  }),
  footer: z.strictObject({
    about: text,
    columns: z.array(z.strictObject({ title: text, links: z.array(linkSchema).min(1) })).max(3),
    /** {year} and {name} are replaced at build time. */
    copyright: text,
  }),
  seo: z.strictObject({
    /** Must contain %s, e.g. "%s | Business Name". */
    titleTemplate: text.refine((v) => v.includes("%s"), "Must contain %s"),
    defaultTitle: text,
    description: text.max(300),
    keywords: z.array(text),
    twitterHandle: z
      .string()
      .regex(/^@\w{1,15}$/, "e.g. @business")
      .optional(),
    /** true = ask search engines not to index (demo / staging sites). */
    noindex: z.boolean(),
  }),
  compliance: z.strictObject({
    cookieNotice: z.boolean(),
    legalPages: z.strictObject({
      privacy: z.boolean(),
      terms: z.boolean(),
      refund: z.boolean(),
      shipping: z.boolean(),
    }),
    legalLastUpdated: z.iso.date(),
    /** City/state whose courts have jurisdiction, used in the terms page. */
    jurisdiction: text,
    gstin: text.optional(),
    /** Corporate Identity Number (companies registered in India), shown in the footer. */
    cin: text.optional(),
    grievanceOfficer: z
      .strictObject({
        name: text,
        email: z.email(),
      })
      .optional(),
  }),
  features: z.strictObject({
    /** Lite mode: disables smooth scroll, reveal animations, count-up and map pulses. */
    lite: z.boolean(),
    smoothScroll: z.boolean(),
    whatsappButton: z.boolean(),
    themeToggle: z.boolean(),
    /** Slim band-coloured bar above the header (desktop): message, hours, phone, email. */
    topBar: z.boolean(),
  }),
  theme: z.strictObject({
    defaultMode: z.enum(["light", "dark", "system"]),
    /** Colour preset from src/theme/tokens.ts COLOR_PRESETS (navy | emerald | steel). Font pairing: src/theme/fonts.ts. */
    colorPreset: z.enum(COLOR_PRESET_NAMES),
  }),
  topBar: z.strictObject({
    /** Short line on the left, e.g. "WHO-GMP certified manufacturer since 1998". */
    message: text,
    /** Office hours summary, e.g. "Mon–Sat 9:30–18:00". */
    hours: text,
  }),
  demoBadge: z.strictObject({
    enabled: z.boolean(),
    label: text,
    href: z.url({ protocol: /^https$/ }),
  }),
  forms: z.strictObject({
    /**
     * Optional HTTPS endpoint that receives form JSON via POST (contact, rfq, application).
     * Empty = mock mode: nothing is sent. Attached files are never uploaded: only their
     * names and sizes are included (a backend must add real uploads).
     */
    endpoint: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
    /** File picker limits for RFQ attachments and CVs. */
    upload: z.strictObject({
      /** Extensions incl. the dot, e.g. [".pdf", ".dwg"]. */
      rfqTypes: z.array(z.string().regex(/^\.[a-z0-9]+$/)).min(1),
      resumeTypes: z.array(z.string().regex(/^\.[a-z0-9]+$/)).min(1),
      maxSizeMb: z.number().positive().max(50),
      maxFiles: z.number().int().min(1).max(10),
    }),
  }),
  blocks: blocksSchema,
  pages: pagesSchema,
  ui: uiSchema,
});

export type Site = z.infer<typeof siteSchema>;
export type Blocks = Site["blocks"];
export type UiStrings = Site["ui"];
export type Link = z.infer<typeof linkSchema>;
export type ImageData = z.infer<typeof imageSchema>;
export type SectionCopy = z.infer<typeof sectionCopySchema>;
export type FeatureBlock = z.infer<typeof featureBlockSchema>;
export type IconItem = z.infer<typeof iconItemSchema>;
export type Day = z.infer<typeof daySchema>;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/* -------------------------------------------------------------------------- */
/* data/*.json                                                                */
/* -------------------------------------------------------------------------- */

/** `sample: true` marks placeholder content that must be replaced before a site goes live. */
const sample = z.boolean();

const geoSchema = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/** A downloadable file in /public (brochure, certificate, company profile). */
export const documentSchema = z.strictObject({
  title: text,
  /** /public path, e.g. /downloads/company-profile.pdf */
  file: text.regex(/^\/(?!\/)\S+\.(pdf|docx?|xlsx?|zip)$/, "A /public path ending in .pdf, .doc(x), .xls(x) or .zip"),
  /** Display size, e.g. "1.2 MB". */
  size: text,
  pages: z.number().int().positive().optional(),
  description: text.optional(),
  icon: iconName.optional(),
});

const specRowSchema = z.strictObject({ label: text, value: text });

export const productCategorySchema = z.strictObject({
  slug,
  name: text,
  summary: text.max(240),
  icon: iconName,
});

export const productSchema = z.strictObject({
  slug,
  name: text,
  /** Slug in data/product-categories.json. */
  category: slug,
  /** Short line under the name, e.g. composition or model number. */
  subtitle: text.optional(),
  summary: text.max(240),
  description: z.array(text).min(1),
  image: imageSchema,
  /** Spec table rows (label / value). */
  specs: z.array(specRowSchema).min(1),
  /** Uses / applications. */
  applications: z.array(text),
  /** Pack sizes / packaging options. */
  packaging: z.array(text),
  highlights: z.array(text),
  /** Indicative price line, e.g. "From ₹14 per strip of 10 (ex-works)". Omit to hide prices. */
  price: text.optional(),
  /** Minimum order quantity, e.g. "50,000 strips". */
  moq: text.optional(),
  /** Product brochure / technical data sheet. */
  brochure: documentSchema.optional(),
  /** Slugs in data/industries.json. */
  industries: z.array(slug),
  featured: z.boolean(),
  seo: pageSeoSchema.optional(),
});

export const industrySchema = z.strictObject({
  slug,
  name: text,
  icon: iconName,
  summary: text.max(280),
  /** What the business supplies to this industry. */
  offerings: z.array(text),
  image: imageSchema.optional(),
});

export const facilitySchema = z.strictObject({
  slug,
  name: text,
  /** e.g. "Plant 1 · Sanand, Gujarat" */
  location: text,
  summary: text.max(320),
  image: imageSchema,
  /** Key figures (area, capacity, lines...). */
  specs: z.array(specRowSchema),
  /** Equipment / capabilities. */
  equipment: z.array(text),
  /** Certification titles that cover this facility. */
  certifiedBy: z.array(text),
  sample,
});

export const teamMemberSchema = z.strictObject({
  name: text,
  role: text,
  bio: text.optional(),
  image: imageSchema.optional(),
  sample,
});

export const testimonialSchema = z.strictObject({
  name: text,
  /** Designation, e.g. "Head of Procurement". */
  role: text.optional(),
  /** Client organisation (may be generic, e.g. "Hospital chain, Kenya"). */
  company: text.optional(),
  quote: text,
  rating: z.number().int().min(1).max(5).optional(),
  /** Optional link to a data/products.json slug (filters per product page). */
  product: slug.optional(),
  date: text.optional(),
  sample,
});

export const faqSchema = z.strictObject({
  question: text,
  answer: text,
  /** Product slugs this question also appears on. */
  products: z.array(slug).optional(),
});

export const trustBadgeSchema = z.strictObject({
  icon: iconName,
  title: text,
  detail: text.optional(),
});

export const processStepSchema = z.strictObject({
  icon: iconName,
  title: text,
  description: text,
});

/** A counter in the stats band: counts up from 0 to `value` when it scrolls into view. */
export const statSchema = z.strictObject({
  value: z.number().nonnegative(),
  decimals: z.number().int().min(0).max(2).optional(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  label: text,
  detail: text.optional(),
  icon: iconName.optional(),
  sample,
});

/** Certification / approval / registration shown as a badge. */
export const certificationSchema = z.strictObject({
  icon: iconName,
  /** e.g. "WHO-GMP" */
  title: text,
  issuer: text,
  /** Registration / certificate number or year. */
  detail: text.optional(),
  /** What it covers, e.g. "Tablets, capsules and oral liquids, Plant 1". */
  scope: text.optional(),
  /** Display date, e.g. "Mar 2028". */
  validUntil: text.optional(),
  /** Certificate copy to download. */
  certificate: documentSchema.optional(),
  sample,
});

/** Client "logo" rendered as a neutral wordmark (icon + name), so no third-party logo files are needed. */
export const clientSchema = z.strictObject({
  name: text,
  /** Sector, also used to group the clients page wall. */
  sector: text,
  icon: iconName,
  /** Country / region line. */
  country: text.optional(),
  logo: imageSchema.optional(),
  sample,
});

export const PRESENCE_KINDS = ["hq", "plant", "office", "market"] as const;
export type PresenceKind = (typeof PRESENCE_KINDS)[number];

/** A point on the global presence map. */
export const locationSchema = z.strictObject({
  name: text,
  kind: z.enum(PRESENCE_KINDS),
  /** Country / region line. */
  region: text,
  detail: text.optional(),
  geo: geoSchema,
  /** Where the name sits around the dot (default "right"). */
  labelSide: z.enum(["top", "bottom", "left", "right"]).optional(),
  /** Show the name on the map (desktop). Other points show as dots only. */
  showLabel: z.boolean(),
});

export const timelineEntrySchema = z.strictObject({
  year: text,
  title: text,
  text,
});

export const jobSchema = z.strictObject({
  slug,
  title: text,
  department: text,
  location: text,
  type: text,
  experience: text,
  summary: text.max(280),
  responsibilities: z.array(text).min(1),
  requirements: z.array(text).min(1),
  /** Display date, e.g. "Dec 2026". */
  posted: text,
  sample,
});

export const officeSchema = z.strictObject({
  name: text,
  /** e.g. "Corporate office", "Plant 1", "Export office". */
  kind: text,
  address: z.array(text).min(1),
  phone: text.regex(/^\+?[\d\s\-()]{7,20}$/).optional(),
  email: z.email().optional(),
  hours: text.optional(),
  geo: geoSchema.optional(),
});

export const productCategoriesSchema = z.array(productCategorySchema);
export const productsSchema = z.array(productSchema);
export const industriesSchema = z.array(industrySchema);
export const facilitiesSchema = z.array(facilitySchema);
export const teamSchema = z.array(teamMemberSchema);
export const testimonialsSchema = z.array(testimonialSchema);
export const faqsSchema = z.array(faqSchema);
export const statsSchema = z.array(statSchema);
export const trustBadgesSchema = z.array(trustBadgeSchema);
export const processSchema = z.array(processStepSchema);
export const certificationsSchema = z.array(certificationSchema);
export const clientsSchema = z.array(clientSchema);
export const locationsSchema = z.array(locationSchema);
export const timelineSchema = z.array(timelineEntrySchema);
export const jobsSchema = z.array(jobSchema);
export const officesSchema = z.array(officeSchema);
export const documentsSchema = z.array(documentSchema);

export type DocumentFile = z.infer<typeof documentSchema>;
export type SpecRow = z.infer<typeof specRowSchema>;
export type ProductCategory = z.infer<typeof productCategorySchema>;
export type Product = z.infer<typeof productSchema>;
export type Industry = z.infer<typeof industrySchema>;
export type Facility = z.infer<typeof facilitySchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Stat = z.infer<typeof statSchema>;
export type TrustBadge = z.infer<typeof trustBadgeSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type Client = z.infer<typeof clientSchema>;
export type PresenceLocation = z.infer<typeof locationSchema>;
export type TimelineEntry = z.infer<typeof timelineEntrySchema>;
export type Job = z.infer<typeof jobSchema>;
export type Office = z.infer<typeof officeSchema>;

/* -------------------------------------------------------------------------- */
/* content/legal.json                                                         */
/* -------------------------------------------------------------------------- */

export const LEGAL_KEYS = ["privacy", "terms", "refund", "shipping"] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

export const legalSchema = z.strictObject({
  pages: z
    .array(
      z.strictObject({
        key: z.enum(LEGAL_KEYS),
        slug,
        title: text,
        description: text.max(300),
        intro: z.array(text),
        sections: z
          .array(
            z.strictObject({
              heading: text,
              paragraphs: z.array(text).default([]),
              list: z.array(text).default([]),
            }),
          )
          .min(1),
      }),
    )
    .refine(
      (pages) => LEGAL_KEYS.every((k) => pages.filter((p) => p.key === k).length === 1),
      `Exactly one page per key: ${LEGAL_KEYS.join(", ")}`,
    ),
});

export type Legal = z.infer<typeof legalSchema>;
export type LegalPage = Legal["pages"][number];

/* -------------------------------------------------------------------------- */
/* Forms                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Error messages are codes (keys of ui.form.errors in site.json), not text,
 * so the same schema works on client and server and copy stays in JSON.
 */
export type FormErrorCode = keyof UiStrings["form"]["errors"];
const err = (code: FormErrorCode) => ({ error: code });

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, err("required")).min(2, err("tooShort")).max(80, err("tooLong")),
  phone: z
    .string()
    .trim()
    .min(1, err("required"))
    .regex(/^\+?[\d\s\-()]{7,20}$/, err("invalidPhone")),
  email: z.union([z.literal(""), z.email(err("invalidEmail")).max(120, err("tooLong"))]),
  service: z.string().max(120, err("tooLong")),
  message: z.string().trim().min(1, err("required")).min(10, err("tooShort")).max(2000, err("tooLong")),
  consent: z.boolean().refine((v) => v, err("consent")),
  /** Honeypot: real users never fill this hidden field. */
  company: z.string().max(0).optional(),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

/** Metadata of a picked file. The file itself is not sent in the demo (UI only). */
export const fileMetaSchema = z.object({
  name: z.string().min(1).max(200),
  size: z.number().int().nonnegative(),
});
export type FileMeta = z.infer<typeof fileMetaSchema>;

export const rfqFormSchema = z.object({
  products: z.array(z.string()).min(1, err("selectOne")),
  quantity: z.string().trim().min(1, err("required")).max(200, err("tooLong")),
  destination: z.string().trim().max(120, err("tooLong")),
  timeline: z.string().min(1, err("required")),
  requirements: z.string().trim().max(2000, err("tooLong")),
  attachments: z.array(fileMetaSchema),
  organisation: z.string().trim().min(1, err("required")).min(2, err("tooShort")).max(120, err("tooLong")),
  name: contactFormSchema.shape.name,
  designation: z.string().trim().max(80, err("tooLong")),
  email: z.email(err("invalidEmail")).max(120, err("tooLong")),
  phone: contactFormSchema.shape.phone,
  country: z.string().min(1, err("required")),
  consent: contactFormSchema.shape.consent,
  company: z.string().max(0).optional(),
});

export type RfqFormInput = z.input<typeof rfqFormSchema>;
export type RfqFormValues = z.output<typeof rfqFormSchema>;

export const applicationFormSchema = z.object({
  role: z.string().min(1, err("required")),
  name: contactFormSchema.shape.name,
  email: z.email(err("invalidEmail")).max(120, err("tooLong")),
  phone: contactFormSchema.shape.phone,
  experience: z.string().trim().min(1, err("required")).max(80, err("tooLong")),
  linkedin: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "invalidUrl" })]),
  note: z.string().trim().max(1500, err("tooLong")),
  resume: z.array(fileMetaSchema).min(1, err("fileRequired")).max(1, err("tooManyFiles")),
  consent: contactFormSchema.shape.consent,
  company: z.string().max(0).optional(),
});

export type ApplicationFormInput = z.input<typeof applicationFormSchema>;
export type ApplicationFormValues = z.output<typeof applicationFormSchema>;

export type FormKind = "contact" | "rfq" | "application";
export type SubmitFormResult =
  | { ok: true; reference: string }
  | { ok: false; error: "invalid" | "network" };
