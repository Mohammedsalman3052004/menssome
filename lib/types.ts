export type Badge = "New" | "Bestseller" | "Limited";
export type Colour = { name: string; hex: string };
export type Subcategory = { slug: string; name: string };

export type Category = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  subcategories: Subcategory[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** category slug */
  category: string;
  /** subcategory slug */
  subcategory: string;
  categoryName: string;
  subcategoryName: string;
  images: string[];
  colours: Colour[];
  sizes: string[];
  /** Price range in rupees. Both empty = "Price on WhatsApp" */
  priceMin: number | null;
  priceMax: number | null;
  badge?: Badge;
  featured: boolean;
  description: string;
};

export type Faq = { id: string; question: string; answer: string };

export type Popup = {
  id: string;
  name: string;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  text: string;
  buttonLabel: string | null;
  buttonUrl: string | null;
};

export type SiteImageKey = "hero" | "brand_band" | "team_orders";
export type SiteImages = Partial<Record<SiteImageKey, string>>;
