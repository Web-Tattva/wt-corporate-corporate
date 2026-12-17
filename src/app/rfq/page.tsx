import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { RfqSection } from "@/components/sections/rfq-section";
import { getLegalPages, getProductCategories, getProducts, getSite, getTrustBadges } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { telHref } from "@/lib/site-utils";

const PATH = "/rfq";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.rfq;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function RfqPage() {
  const [site, categories, products, badges, legalPages, shared] = await Promise.all([
    getSite(),
    getProductCategories(),
    getProducts(),
    getTrustBadges(),
    getLegalPages(),
    sharedSections(),
  ]);
  const { ui } = site;
  const page = site.pages.rfq;
  const privacy = legalPages.find((p) => p.key === "privacy");
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];
  const groups = categories
    .map((c) => ({
      name: c.name,
      products: products.filter((p) => p.category === c.slug).map((p) => ({ value: p.slug, label: p.name })),
    }))
    .filter((g) => g.products.length > 0);

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          rfqForm: (ctx) => (
            <RfqSection
              {...ctx}
              copy={page.form}
              form={{
                groups,
                copy: { form: ui.form, rfq: ui.rfq, upload: ui.upload },
                upload: {
                  accept: site.forms.upload.rfqTypes,
                  maxSizeMb: site.forms.upload.maxSizeMb,
                  maxFiles: site.forms.upload.maxFiles,
                },
                privacy: { label: ui.cookie.policyLink, href: privacy ? `/legal/${privacy.slug}` : null },
                endpoint: site.forms.endpoint,
              }}
              aside={{
                title: page.asideTitle,
                points: page.asidePoints,
                badges,
                contact: { label: ui.footer.contact, phone: site.contact.phone, telHref: telHref(site.contact.phone), email: site.contact.email },
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
