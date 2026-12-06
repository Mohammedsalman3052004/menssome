import type { Metadata } from "next";
import { Suspense } from "react";
import PageHero from "@/components/PageHero";
import ShopClient from "@/components/ShopClient";
import { getCategories, getProducts } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Shop jerseys, sportswear, tees and shirts",
  description:
    "Browse men's jerseys, sportswear, graphic tees, shirts and accessories from Menssome in Salem. Filter by category, size and colour, then enquire on WhatsApp.",
  path: "/shop",
});

export default async function ShopPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <>
      <PageHero
        tone="paper"
        title="Shop"
        intro="Filter by category, size and colour. Tap Enquire on any product and we'll reply on WhatsApp."
      />
      <Suspense fallback={<div className="container shop-loading">Loading products</div>}>
        <ShopClient products={products} categories={categories} />
      </Suspense>
    </>
  );
}
