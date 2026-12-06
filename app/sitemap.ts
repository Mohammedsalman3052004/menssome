import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/whatsapp";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const now = new Date();
  const fixed = ["/", "/shop", "/team-orders", "/branches", "/about", "/contact", "/faq", "/privacy-policy", "/terms"].map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : path.includes("privacy") || path.includes("terms") ? 0.3 : 0.7,
    }),
  );
  const cats = categories.map((c) => ({
    url: absoluteUrl(`/category/${c.slug}`),
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const prods = products.map((p) => ({
    url: absoluteUrl(`/product/${p.slug}`),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...fixed, ...cats, ...prods];
}
