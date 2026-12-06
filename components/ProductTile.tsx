import Image from "next/image";
import Link from "next/link";
import { messages } from "@/config/site";
import { formatPriceRange } from "@/lib/format";
import type { Product } from "@/lib/types";
import { absoluteUrl, whatsAppFor } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

type Props = { product: Product; priority?: boolean; sizes?: string };

export default function ProductTile({
  product,
  priority = false,
  sizes = "(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 50vw",
}: Props) {
  const price = formatPriceRange(product.priceMin, product.priceMax);
  const href = `/product/${product.slug}`;
  const quick = whatsAppFor(messages.productQuick, {
    product: product.name,
    category: product.categoryName,
    url: absoluteUrl(href),
  });

  return (
    <article className="tile">
      <Link href={href} className="tile__media" aria-label={product.name}>
        <Image
          src={product.images[0] ?? "/brand/og.jpg"}
          alt={`${product.name}`}
          fill
          sizes={sizes}
          priority={priority}
          className="tile__img tile__img--main"
        />
        {product.images[1] ? (
          <Image src={product.images[1]} alt="" fill sizes={sizes} className="tile__img tile__img--alt" />
        ) : null}
        {product.badge ? <span className={`badge badge--${product.badge.toLowerCase()}`}>{product.badge}</span> : null}
      </Link>

      <div className="tile__meta">
        <div>
          <h3 className="tile__name">
            <Link href={href}>{product.name}</Link>
          </h3>
          <p className="tile__cat">{product.subcategoryName}</p>
        </div>
        <p className="tile__price">{price ?? "Price on WhatsApp"}</p>
      </div>

      <div className="tile__foot">
        <ul className="dots" aria-label="Available colours">
          {product.colours.map((c) => (
            <li key={c.name} title={c.name} style={{ background: c.hex }}>
              <span className="visually-hidden">{c.name}</span>
            </li>
          ))}
        </ul>
        <a href={quick} target="_blank" rel="noopener noreferrer" className="tile__enquire">
          <WhatsAppIcon size={14} />
          <span>Enquire</span>
        </a>
      </div>
    </article>
  );
}
