import type { Metadata } from "next";
import Link from "next/link";
import AboutRevealImage from "@/components/AboutRevealImage";
import { WhatsAppButton } from "@/components/Button";
import PageHero from "@/components/PageHero";
import { messages, siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { getCategories, getSiteImages } from "@/lib/catalog";
import { whatsAppFor } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "About Menssome",
  description: `Menssome Sports & Men's Wear is a men's clothing store in ${siteConfig.city}, ${siteConfig.region}, selling jerseys, sportswear, tees and shirts across three branches.`,
  path: "/about",
});

export default async function AboutPage() {
  const [categories, siteImages] = await Promise.all([getCategories(), getSiteImages()]);

  return (
    <>
      <PageHero
        title="About Menssome"
        intro={`A men's wear and sports store in ${siteConfig.city}, ${siteConfig.region}, with three branches.`}
      />
      <section className="section container split" aria-labelledby="about-story-title">
        <AboutRevealImage
          src={siteImages.team_orders}
          alt="Menssome Sports & Men's Wear jersey collection"
        />
        <div className="split__text">
          <h2 id="about-story-title" className="section-title">
            Built for {siteConfig.city}
          </h2>
          <p>
            Menssome Sports &amp; Men&rsquo;s Wear is where {siteConfig.city} comes for jerseys, sportswear, graphic
            tees and shirts. Everything on this website is in our branches, so what you see online is what you can come
            and try in person.
          </p>
          <p>
            We stock {categories.map((c) => c.name.toLowerCase()).join(", ")}. If you can&rsquo;t find something here,
            ask us. The shelves are often fuller than the website.
          </p>
          <p>
            Ordering is simple: pick a product, tap enquire, and chat with us on WhatsApp. We confirm size, colour,
            price and availability, and you collect from the branch that suits you.
          </p>
          <ul className="plain-list">
            <li>Three branches across {siteConfig.city}</li>
            <li>Transparent INR price ranges on every product</li>
            <li>Custom team &amp; tournament jerseys to order</li>
          </ul>
          <div className="split__cta">
            <WhatsAppButton href={whatsAppFor(messages.about)}>Chat with us</WhatsAppButton>
            <Link href="/branches" className="text-link">
              Find a branch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
