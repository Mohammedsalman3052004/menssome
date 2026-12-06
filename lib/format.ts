export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "Free Size"];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** "₹200 – ₹400", "₹300", or null when no price is set. */
export function formatPriceRange(min: number | null, max: number | null): string | null {
  const lo = min ?? null;
  const hi = max ?? null;
  if (lo === null && hi === null) return null;
  if (lo !== null && hi !== null) return lo === hi ? inr(lo) : `${inr(Math.min(lo, hi))} – ${inr(Math.max(lo, hi))}`;
  return inr((lo ?? hi) as number);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
