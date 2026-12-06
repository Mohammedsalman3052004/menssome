import type { Product } from "./types";

export const productsInCategory = (products: Product[], slug: string) => products.filter((p) => p.category === slug);
export const newArrivals = (products: Product[], limit = 8) => products.filter((p) => p.badge === "New").slice(0, limit);
export const bestsellers = (products: Product[], limit = 8) => products.filter((p) => p.badge === "Bestseller").slice(0, limit);

export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  const same = products.filter((p) => p.category === product.category && p.id !== product.id);
  const rest = products.filter((p) => p.category !== product.category && p.id !== product.id);
  return [...same, ...rest].slice(0, limit);
}
