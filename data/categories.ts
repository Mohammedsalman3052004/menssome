import type { Category } from "@/lib/types";

/** Fallback / starter data. Once Supabase is connected the live categories come from the database. */
/** Rename freely. Keep each slug in sync with data/products.ts and the image file names. */
export const seedCategories: Category[] = [
  {
    slug: "jerseys",
    name: "Jerseys",
    tagline: "Match-ready and team-ready",
    description: "Football and cricket jerseys, plus custom sets for teams, clubs and tournaments.",
    image: "/categories/jerseys.jpg",
    subcategories: [
      { slug: "football", name: "Football" },
      { slug: "cricket", name: "Cricket" },
      { slug: "custom-team", name: "Custom / Team" },
    ],
  },
  {
    slug: "sports-wear",
    name: "Sports Wear",
    tagline: "Train in comfort",
    description: "Shorts, track pants and training tees for the ground, the gym and the road.",
    image: "/categories/sports-wear.jpg",
    subcategories: [
      { slug: "shorts", name: "Shorts" },
      { slug: "track-pants", name: "Track Pants" },
      { slug: "tees", name: "Tees" },
    ],
  },
  {
    slug: "t-shirts",
    name: "T-Shirts",
    tagline: "Prints that get noticed",
    description: "Bold graphic prints, relaxed oversized fits and clean plain basics.",
    image: "/categories/t-shirts.jpg",
    subcategories: [
      { slug: "graphic", name: "Graphic" },
      { slug: "oversized", name: "Oversized" },
      { slug: "plain", name: "Plain" },
    ],
  },
  {
    slug: "shirts",
    name: "Shirts",
    tagline: "From work to weekend",
    description: "Formal, casual and checked shirts in a wide range of colours.",
    image: "/categories/shirts.jpg",
    subcategories: [
      { slug: "formal", name: "Formal" },
      { slug: "casual", name: "Casual" },
      { slug: "checks", name: "Checks" },
    ],
  },
  {
    slug: "accessories",
    name: "Accessories",
    tagline: "Finish the look",
    description: "Caps, socks and small extras to go with your kit.",
    image: "/categories/accessories.jpg",
    subcategories: [
      { slug: "caps", name: "Caps" },
      { slug: "socks", name: "Socks" },
    ],
  },
];

