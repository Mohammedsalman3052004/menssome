import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { WhatsAppButton } from "@/components/Button";
import CategoryProducts from "@/components/CategoryProducts";
import { messages, siteConfig } from "@/config/site";
import { getCategories, getCategory, getProducts } from "@/lib/catalog";
import { productsInCategory } from "@/lib/productUtils";
import { buildMetadata } from "@/lib/seo";
import { whatsAppFor } from "@/lib/whatsapp";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const cat = await getCategory(params.slug);
  if (!cat) return {};
  return buildMetadata({
    title: `${cat.name} in ${siteConfig.city}`,
    description: `${cat.description} Available at Menssome, ${siteConfig.city}. Enquire on WhatsApp.`,
    path: `/category/${cat.slug}`,
    image: cat.image || undefined,
  });
}

export default async function CategoryPage({ params }: { params: Params }) {
  const cat = await getCategory(params.slug);
  if (!cat) notFound();
  const list = productsInCategory(await getProducts(), cat.slug);

  return (
    <>
      <section className="cat-hero">
        <div className="container cat-hero__inner">
          <div className="cat-hero__text">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: cat.name }]} />
            <h1 className="page-hero__title">{cat.name}</h1>
            <p className="page-hero__intro">{cat.description}</p>
            <div className="page-hero__actions">
              <WhatsAppButton href={whatsAppFor(messages.category, { category: cat.name })} magnetic>
                Ask about {cat.name}
              </WhatsAppButton>
            </div>
          </div>
          <div className="cat-hero__media">
            <Image src={cat.image || "/brand/og.jpg"} alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        </div>
      </section>

      <section className="section container" aria-label={`${cat.name} products`}>
        <Suspense fallback={null}>
          <CategoryProducts category={cat} products={list} />
        </Suspense>
      </section>
    </>
  );
}
