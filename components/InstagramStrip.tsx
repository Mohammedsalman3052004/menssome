import Image from "next/image";
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/types";
import { InstagramIcon } from "./Icons";

/** Static image strip linking to the shop's Instagram. No API or login needed. */
export default function InstagramStrip({ products }: { products: Product[] }) {
  const picks = products.filter((p) => p.images[1]).slice(0, 6);
  return (
    <section className="insta" aria-labelledby="insta-title">
      <div className="container insta__head">
        <h2 id="insta-title" className="section-title">
          Follow @{siteConfig.instagram.handle}
        </h2>
        <a href={siteConfig.instagram.url} target="_blank" rel="noopener noreferrer" className="text-link">
          <InstagramIcon size={16} />
          Open Instagram
        </a>
      </div>
      <ul className="insta__grid">
        {picks.map((p) => (
          <li key={p.id}>
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.name} on Instagram`}
            >
              <Image src={p.images[1]} alt="" fill sizes="(min-width: 1024px) 16vw, 33vw" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
