import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { ClientWall } from "@/components/sections/client-wall";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getClients, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/clients";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.clients;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function ClientsPage() {
  const [site, clients, shared] = await Promise.all([getSite(), getClients(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.clients;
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
          clientWall: (ctx) => <ClientWall {...ctx} copy={page.clientWall} clients={clients} sampleLabel={ui.sampleBadge} />,
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
