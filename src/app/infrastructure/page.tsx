import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { FacilityList } from "@/components/sections/facilities-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getFacilities, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/infrastructure";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.infrastructure;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function InfrastructurePage() {
  const [site, facilities, shared] = await Promise.all([getSite(), getFacilities(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.infrastructure;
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
          facilityList: (ctx) => (
            <FacilityList
              {...ctx}
              facilities={facilities}
              heading={site.blocks.facilities.title}
              labels={{ ...ui.facilities, specs: ui.products.specsTitle }}
              sampleLabel={ui.sampleBadge}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
