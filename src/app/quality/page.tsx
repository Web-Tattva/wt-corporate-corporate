import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { CertificationGrid } from "@/components/sections/certification-grid";
import { FeatureBlockSection } from "@/components/sections/feature-block-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getCertifications, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/quality";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.quality;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function QualityPage() {
  const [site, certifications, shared] = await Promise.all([getSite(), getCertifications(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.quality;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          qualityPolicy: (ctx) => <FeatureBlockSection {...ctx} block={page.policy} reverse />,
          certificationGrid: (ctx) => (
            <CertificationGrid
              {...ctx}
              copy={page.certificationGrid}
              certifications={certifications}
              labels={ui.certifications}
              documentLabels={ui.documents}
              sampleLabel={ui.sampleBadge}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
