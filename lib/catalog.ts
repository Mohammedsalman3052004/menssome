import { cache } from "react";
import { seedCategories } from "@/data/categories";
import { seedFaqs } from "@/data/faqs";
import { seedProducts } from "@/data/products";
import { getServerClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_IMAGES } from "./siteImages";
import type { Category, Colour, Faq, Popup, Product, SiteImages } from "./types";

/**
 * Every public read goes through here. If Supabase is not configured yet
 * (or is unreachable) the site falls back to the starter data, so it never breaks.
 */

type CategoryRow = {
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  image: string | null;
  subcategories: { slug: string; name: string }[] | null;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string | null;
  images: string[] | null;
  colours: Colour[] | null;
  sizes: string[] | null;
  price_min: number | null;
  price_max: number | null;
  badge: Product["badge"] | null;
  featured: boolean | null;
  description: string | null;
};

function attachNames(p: Omit<Product, "categoryName" | "subcategoryName">, cats: Category[]): Product {
  const cat = cats.find((c) => c.slug === p.category);
  return {
    ...p,
    categoryName: cat?.name ?? p.category,
    subcategoryName: cat?.subcategories.find((s) => s.slug === p.subcategory)?.name ?? p.subcategory,
  };
}

export const getCategories = cache(async (): Promise<Category[]> => {
  const db = getServerClient();
  if (db) {
    const { data, error } = await db.from("categories").select("*").order("sort_order").order("name");
    if (!error && data && data.length) {
      return (data as CategoryRow[]).map((c) => ({
        slug: c.slug,
        name: c.name,
        tagline: c.tagline ?? "",
        description: c.description ?? "",
        image: c.image ?? "",
        subcategories: c.subcategories ?? [],
      }));
    }
  }
  return seedCategories;
});

export const getProducts = cache(async (): Promise<Product[]> => {
  const cats = await getCategories();
  const db = getServerClient();
  if (db) {
    const { data, error } = await db
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (!error && data && data.length) {
      return (data as ProductRow[]).map((r) =>
        attachNames(
          {
            id: r.id,
            slug: r.slug,
            name: r.name,
            category: r.category,
            subcategory: r.subcategory ?? "",
            images: r.images && r.images.length ? r.images : [],
            colours: r.colours ?? [],
            sizes: r.sizes ?? [],
            priceMin: r.price_min,
            priceMax: r.price_max,
            badge: r.badge ?? undefined,
            featured: Boolean(r.featured),
            description: r.description ?? "",
          },
          cats,
        ),
      );
    }
  }
  return seedProducts.map((p) => attachNames(p, cats));
});

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.slug === slug);
}

export const getFaqs = cache(async (): Promise<Faq[]> => {
  const db = getServerClient();
  if (db) {
    const { data, error } = await db.from("faqs").select("id,question,answer").eq("is_active", true).order("sort_order");
    if (!error && data && data.length) return data as Faq[];
  }
  return seedFaqs.map((f, i) => ({ id: `seed-${i}`, ...f }));
});

export const getPopups = cache(async (): Promise<Popup[]> => {
  const db = getServerClient();
  if (!db) return [];
  const { data, error } = await db.from("popups").select("*").eq("is_active", true).order("sort_order");
  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    imageUrl: (r.image_url as string | null) ?? null,
    imageWidth: (r.image_width as number | null) ?? null,
    imageHeight: (r.image_height as number | null) ?? null,
    text: (r.body_text as string | null) ?? "",
    buttonLabel: (r.button_label as string | null) ?? null,
    buttonUrl: (r.button_url as string | null) ?? null,
  }));
});


export const getSiteImages = cache(async (): Promise<Required<SiteImages>> => {
  const out: Required<SiteImages> = { ...DEFAULT_SITE_IMAGES };
  const db = getServerClient();
  if (db) {
    const { data } = await db.from("site_images").select("key,url");
    data?.forEach((r) => {
      if (r.url && r.key in out) out[r.key as keyof SiteImages] = r.url as string;
    });
  }
  return out;
});
