import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { FeatureBlockSection } from "@/components/sections/feature-block-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { TimelineSection } from "@/components/sections/timeline-section";
import { ValuesSection } from "@/components/sections/values-section";
import { getSite, getTimeline } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/about";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.about;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function AboutPage() {
  const [site, timeline, shared] = await Promise.all([getSite(), getTimeline(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.about;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];
  const { items, ...valuesCopy } = page.values;

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          story: (ctx) => <FeatureBlockSection {...ctx} block={page.story} />,
          timeline: (ctx) => <TimelineSection {...ctx} copy={page.timeline} entries={timeline} />,
          values: (ctx) => <ValuesSection {...ctx} copy={valuesCopy} items={items} />,
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
