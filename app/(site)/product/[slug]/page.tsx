import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import { siteConfig } from "@/config/site";
import { getProduct, getProducts } from "@/lib/catalog";
import { relatedProducts } from "@/lib/productUtils";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/whatsapp";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return {};
  return buildMetadata({
    title: `${product.name} in ${siteConfig.city}`,
    description: `${product.description} Available at Menssome, ${siteConfig.city}. Enquire on WhatsApp for price and availability.`,
    path: `/product/${product.slug}`,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const catLabel = product.categoryName;
  const subLabel = product.subcategoryName;
  const related = relatedProducts(await getProducts(), product, 4);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => (i.startsWith("http") ? i : absoluteUrl(i))),
    category: catLabel,
    brand: { "@type": "Brand", name: siteConfig.shortName },
    color: product.colours.map((c) => c.name).join(", "),
  };
  const low = product.priceMin ?? product.priceMax;
  const high = product.priceMax ?? product.priceMin;
  if (low !== null && high !== null) {
    jsonLd.offers = {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(low, high),
      highPrice: Math.max(low, high),
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/product/${product.slug}`),
    };
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="container crumbs-row">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: catLabel, href: `/category/${product.category}` },
            { label: product.name },
          ]}
        />
      </div>
      <ProductDetail product={product} categoryLabel={catLabel} subcategoryLabel={subLabel} />
      <section className="section container" aria-labelledby="related-title">
        <h2 id="related-title" className="section-title">
          You may also like
        </h2>
        <ProductGrid products={related} reveal />
      </section>
    </>
  );
}
