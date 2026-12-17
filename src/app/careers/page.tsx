import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { ApplySection } from "@/components/sections/apply-section";
import { JobList } from "@/components/sections/job-list";
import { PageHeader } from "@/components/sections/page-header";
import { PerksSection } from "@/components/sections/perks-section";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getJobs, getLegalPages, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/careers";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.careers;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function CareersPage() {
  const [site, jobs, legalPages, shared] = await Promise.all([getSite(), getJobs(), getLegalPages(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.careers;
  const privacy = legalPages.find((p) => p.key === "privacy");
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];
  const { items, image, ...perksCopy } = page.perks;

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          perks: (ctx) => <PerksSection {...ctx} copy={perksCopy} items={items} image={image} />,
          openings: (ctx) => <JobList {...ctx} copy={page.openings} jobs={jobs} labels={ui.careers} sampleLabel={ui.sampleBadge} />,
          apply: (ctx) => (
            <ApplySection
              {...ctx}
              copy={page.apply}
              form={{
                roles: jobs.map((j) => ({ value: j.slug, label: `${j.title} · ${j.location}` })),
                copy: { form: ui.form, application: ui.application, upload: ui.upload },
                upload: { accept: site.forms.upload.resumeTypes, maxSizeMb: site.forms.upload.maxSizeMb },
                privacy: { label: ui.cookie.policyLink, href: privacy ? `/legal/${privacy.slug}` : null },
                endpoint: site.forms.endpoint,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
