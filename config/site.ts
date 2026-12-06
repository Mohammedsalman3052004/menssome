/**
 * Single source of truth for business details, WhatsApp numbers and message templates.
 * Edit this file to change numbers, branches, social links and the wording of WhatsApp messages.
 *
 * Message tokens in {curly braces} are filled in automatically. See lib/whatsapp.ts.
 */

export type Branch = {
  id: string;
  name: string;
  area: string;
  address: string;
  /** Number shown to customers, any format */
  phone: string;
  /** WhatsApp number, digits only with country code (e.g. 918754466203) */
  whatsapp: string;
  /** Optional: paste a Google Maps share link. If empty, a search link is built from the address */
  mapsUrl?: string;
  /** Optional opening hours text, shown only when filled in */
  hours?: string;
  /** true = details still to be confirmed. Shown as "details coming soon" and kept out of SEO data */
  isPlaceholder?: boolean;
};

export const siteConfig = {
  name: "Menssome Sports & Men's Wear",
  shortName: "Menssome",
  tagline: "Jerseys, sportswear, tees and shirts in Salem",
  description:
    "Men's jerseys, sportswear, graphic tees and shirts at Menssome Sports & Men's Wear, Salem, Tamil Nadu. Browse online and enquire on WhatsApp.",
  /** Set NEXT_PUBLIC_SITE_URL in your hosting settings to your real domain */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://menssome.vercel.app").replace(/\/$/, ""),
  locale: "en_IN",
  city: "Salem",
  region: "Tamil Nadu",
  announcement: "Visit any of our 3 branches in Salem",

  /** Main WhatsApp number. Digits only with country code. */
  whatsappNumber: "918754466203",
  phoneDisplay: "087544 66203",
  phoneHref: "+918754466203",

  instagram: {
    handle: "menssome_fashion",
    url: "https://www.instagram.com/menssome_fashion/",
  },
} as const;

export const branches: Branch[] = [
  {
    id: "ettikuttai-medu",
    name: "Ettikuttai Medu",
    area: "Salem",
    address: "Ettikuttai Medu, Salem, Tamil Nadu 637102",
    phone: "087544 66203",
    whatsapp: "918754466203",
  },
  {
    id: "branch-2",
    name: "Branch 2",
    area: "Salem",
    address: "Address to be added",
    phone: "087544 66203",
    whatsapp: "918754466203",
    isPlaceholder: true,
  },
  {
    id: "branch-3",
    name: "Branch 3",
    area: "Salem",
    address: "Address to be added",
    phone: "087544 66203",
    whatsapp: "918754466203",
    isPlaceholder: true,
  },
];

/**
 * WhatsApp message templates. Every button on the site uses one of these.
 * Tokens: {product} {category} {size} {colour} {url} {branch}
 */
export const messages = {
  general: "Hi Menssome, I'd like to know more about your collection. What's available?",
  home: "Hi Menssome, I saw your website. I'd like to see what's available at your shop.",
  floating: "Hi Menssome, I have a question about your products.",
  shop: "Hi Menssome, I'm browsing your online catalogue. Can you help me choose?",
  category: "Hi Menssome, I'd like to see your *{category}* collection. What's available?",
  product:
    "Hi Menssome, I'm interested in *{product}* ({category}). Size: {size}. Colour: {colour}. Product link: {url}. Is it available?",
  productQuick: "Hi Menssome, is *{product}* ({category}) available? {url}",
  team: "Hi Menssome, I'd like to order custom jerseys for our team. Can you share the options and what you need from us?",
  about: "Hi Menssome, I'd like to know more about your shop.",
  contact: "Hi Menssome, I have a question.",
  branch: "Hi Menssome, I'd like to visit your *{branch}* branch. Can you share the details?",
  noResults: "Hi Menssome, I couldn't find what I'm looking for on the website. Can you help?",
  sizeNotChosen: "to be confirmed",
  colourNotChosen: "to be confirmed",
} as const;
