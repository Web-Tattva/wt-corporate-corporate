import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { ProductIndex } from "@/components/sections/product-index";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getProductCategories, getProducts, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/products";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.products;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function ProductsPage() {
  const [site, categories, products, shared] = await Promise.all([getSite(), getProductCategories(), getProducts(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.products;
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
          productIndex: (ctx) => <ProductIndex {...ctx} categories={categories} products={products} labels={ui.products} />,
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
