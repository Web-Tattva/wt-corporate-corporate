import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/features/json-ld";
import { CtaSection } from "@/components/sections/cta-section";
import { PageHeader } from "@/components/sections/page-header";
import { ProductsSection } from "@/components/sections/products-section";
import { ProductDetail } from "@/components/sections/product-detail";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getIndustries, getProduct, getProductCategories, getProducts, getSite } from "@/lib/data";
import { productPath, rfqPath, slugParams } from "@/lib/routes";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  return slugParams((await getProducts()).map((p) => p.slug));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [site, product] = await Promise.all([getSite(), getProduct(slug)]);
  if (!product) return {};
  return pageMetadata(site, {
    title: product.seo?.title ?? product.name,
    description: product.seo?.description ?? product.summary,
    path: productPath(product.slug),
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [site, categories, products, industries, shared] = await Promise.all([
    getSite(),
    getProductCategories(),
    getProducts(),
    getIndustries(),
    sharedSections({ product }),
  ]);
  const { ui } = site;
  const page = site.pages.products;
  const category = categories.find((c) => c.slug === product.category);
  const path = productPath(product.slug);
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: "/products" },
    { name: product.name, path },
  ];
  const sameCategory = products.filter((p) => p.slug !== product.slug && p.category === product.category);
  const related = [...sameCategory, ...products.filter((p) => p.slug !== product.slug && p.category !== product.category && p.featured)].slice(0, 4);
  const message = `${site.ui.products.requestQuote}: ${product.name} (${site.business.name})`;

  return (
    <>
      <PageHeader title={product.name} subtitle={product.subtitle} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.detail.sections}
        sections={{
          ...shared,
          detail: (ctx) => (
            <ProductDetail
              {...ctx}
              product={product}
              category={category}
              industries={industries}
              labels={ui.products}
              documentLabels={ui.documents}
              specsNote={page.detail.specsNote}
              quoteHref={rfqPath(product.slug)}
              whatsappHref={`https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`}
              externalLabel={ui.externalLinkSuffix}
            />
          ),
          related: (ctx) => (
            <ProductsSection
              {...ctx}
              copy={{ title: ui.products.relatedTitle }}
              products={related}
              categories={categories}
              viewLabel={ui.products.viewProduct}
              viewAll={{ label: ui.products.backToProducts, href: "/products" }}
            />
          ),
          // The product CTA quotes this product; the secondary link keeps the site-wide one.
          cta: (ctx) => (
            <CtaSection
              {...ctx}
              copy={{
                title: page.detail.ctaTitle,
                subtitle: page.detail.ctaSubtitle,
                primary: { label: ui.products.requestQuote, href: rfqPath(product.slug) },
                secondary: site.blocks.cta.secondary,
              }}
              externalLabel={ui.externalLinkSuffix}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
