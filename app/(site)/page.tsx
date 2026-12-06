import type { Metadata } from "next";
import BranchList from "@/components/BranchList";
import { ButtonLink, WhatsAppButton } from "@/components/Button";
import CategoryStrip from "@/components/CategoryStrip";
import Hero from "@/components/Hero";
import HorizontalStrip from "@/components/HorizontalStrip";
import InstagramStrip from "@/components/InstagramStrip";
import JsonLd from "@/components/JsonLd";
import Marquee from "@/components/Marquee";
import ParallaxBand from "@/components/ParallaxBand";
import ProductGrid from "@/components/ProductGrid";
import ProductTile from "@/components/ProductTile";
import RevealGroup from "@/components/RevealGroup";
import Image from "next/image";
import Link from "next/link";
import { branches, messages, siteConfig } from "@/config/site";
import { getCategories, getProducts, getSiteImages } from "@/lib/catalog";
import { bestsellers, newArrivals } from "@/lib/productUtils";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, normaliseNumber, whatsAppFor } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: `${siteConfig.name} | Jerseys, sportswear and shirts in ${siteConfig.city}`,
  description: siteConfig.description,
  path: "/",
});

export default async function HomePage() {
  const [categories, products, images] = await Promise.all([getCategories(), getProducts(), getSiteImages()]);
  const arrivals = newArrivals(products, 8).length ? newArrivals(products, 8) : products.slice(0, 8);
  const best = bestsellers(products, 8).length ? bestsellers(products, 8) : products.slice(0, 8);

  // Branches with placeholder details are left out until real addresses are added.
  const stores = branches
    .filter((b) => !b.isPlaceholder)
    .map((b) => ({
      "@type": "ClothingStore",
      "@id": `${absoluteUrl("/branches")}#${b.id}`,
      name: `${siteConfig.name}, ${b.name}`,
      url: absoluteUrl("/"),
      image: absoluteUrl("/brand/og.jpg"),
      telephone: `+${normaliseNumber(b.phone)}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: b.address.replace(/,?\s*Salem.*$/i, ""),
        addressLocality: siteConfig.city,
        addressRegion: siteConfig.region,
        addressCountry: "IN",
      },
      sameAs: [siteConfig.instagram.url],
    }));

  return (
    <>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebSite", name: siteConfig.name, url: absoluteUrl("/") },
          ...stores.map((s) => ({ "@context": "https://schema.org", ...s })),
        ]}
      />

      <Hero image={images.hero} />
      <Marquee categories={categories} />

      <section className="section container" aria-labelledby="cats-title">
        <div className="section__head">
          <h2 id="cats-title" className="section-title">
            Shop by category
          </h2>
          <Link href="/shop" className="text-link">
            View all products
          </Link>
        </div>
        <CategoryStrip categories={categories} products={products} />
      </section>

      <HorizontalStrip title="New arrivals" href="/shop?sort=newest" linkLabel="See all new">
        {arrivals.map((p, i) => (
          <ProductTile key={p.id} product={p} priority={i < 3} sizes="(min-width: 1024px) 24vw, 70vw" />
        ))}
      </HorizontalStrip>

      <section className="section container" aria-labelledby="best-title">
        <div className="section__head">
          <h2 id="best-title" className="section-title">
            Bestsellers
          </h2>
          <Link href="/shop" className="text-link">
            Browse the full range
          </Link>
        </div>
        <ProductGrid products={best} reveal />
      </section>

      <ParallaxBand image={images.brand_band}>
        <h2 className="band__title">
          Find it here.
          <br />
          Message us.
          <br />
          We&rsquo;ll get it ready.
        </h2>
        <WhatsAppButton href={whatsAppFor(messages.home)} magnetic>
          Start a chat
        </WhatsAppButton>
      </ParallaxBand>

      <section className="section container split" aria-labelledby="team-title">
        <div className="split__media">
          <Image
            src={images.team_orders}
            alt="Custom team jerseys"
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>
        <div className="split__text">
          <h2 id="team-title" className="section-title">
            Team &amp; bulk orders
          </h2>
          <p>
            Playing in a club, a school team or a local tournament? We can put together matching jerseys for the whole
            squad. Send us your design idea, names and numbers on WhatsApp.
          </p>
          <ul className="plain-list">
            <li>Clubs and academies</li>
            <li>Schools and colleges</li>
            <li>Tournaments and events</li>
            <li>Offices and groups</li>
          </ul>
          <div className="split__cta">
            <WhatsAppButton href={whatsAppFor(messages.team)}>Ask about team orders</WhatsAppButton>
            <ButtonLink href="/team-orders" variant="ghost-dark">
              How it works
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="branches-title">
        <div className="section__head">
          <h2 id="branches-title" className="section-title">
            Three branches in {siteConfig.city}
          </h2>
          <Link href="/branches" className="text-link">
            Branch details
          </Link>
        </div>
        <RevealGroup>
          <BranchList variant="compact" />
        </RevealGroup>
      </section>

      <InstagramStrip products={products} />
    </>
  );
}
