"use client";

import Image from "next/image";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { messages } from "@/config/site";
import { formatPriceRange } from "@/lib/format";
import type { Product } from "@/lib/types";
import { absoluteUrl, whatsAppFor } from "@/lib/whatsapp";
import { Accordion, AccordionItem } from "./Accordion";
import { ButtonLink, WhatsAppButton } from "./Button";

type Props = { product: Product; categoryLabel: string; subcategoryLabel: string };

export default function ProductDetail({ product, categoryLabel, subcategoryLabel }: Props) {
  const [active, setActive] = useState(0);
  const [colourIdx, setColourIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const colour = product.colours[colourIdx];
  const price = formatPriceRange(product.priceMin, product.priceMax);

  const href = whatsAppFor(messages.product, {
    product: product.name,
    category: categoryLabel,
    size: size ?? messages.sizeNotChosen,
    colour: colour?.name ?? messages.colourNotChosen,
    url: absoluteUrl(`/product/${product.slug}`),
  });

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setZoomed((z) => !z);
    }
  }

  return (
    <div className="pdp container">
      <div className="pdp__gallery">
        <ul className="pdp__thumbs" aria-label="Product photos">
          {product.images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className="pdp__thumb"
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i);
                  setZoomed(false);
                }}
              >
                <Image src={src} alt="" fill sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
        <div
          className={`pdp__main ${zoomed ? "is-zoomed" : ""}`}
          role="button"
          tabIndex={0}
          aria-label={zoomed ? "Zoom out" : "Zoom in on photo"}
          onClick={() => setZoomed((z) => !z)}
          onKeyDown={onKey}
          onPointerMove={zoomed ? onMove : undefined}
          onPointerLeave={() => setZoomed(false)}
        >
          <Image
            src={product.images[active] ?? "/brand/og.jpg"}
            alt={`${product.name}, photo ${active + 1}`}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="pdp__img"
            style={{ transform: zoomed ? "scale(2)" : "scale(1)", transformOrigin: origin }}
          />
          {product.badge ? <span className={`badge badge--${product.badge.toLowerCase()}`}>{product.badge}</span> : null}
        </div>
      </div>

      <div className="pdp__info">
        <p className="pdp__cat">
          {categoryLabel} / {subcategoryLabel}
        </p>
        <h1 className="pdp__title">{product.name}</h1>
        <p className="pdp__price">{price ?? "Price on WhatsApp"}</p>

        <div className="pdp__group">
          <p className="pdp__label">
            Colour: <strong>{colour?.name}</strong>
          </p>
          <div className="swatch-row">
            {product.colours.map((c, i) => (
              <button
                key={c.name}
                type="button"
                className="swatch swatch--lg"
                aria-pressed={colourIdx === i}
                aria-label={c.name}
                title={c.name}
                style={{ background: c.hex }}
                onClick={() => setColourIdx(i)}
              />
            ))}
          </div>
        </div>

        <div className="pdp__group">
          <p className="pdp__label">
            Size: <strong>{size ?? "Select a size"}</strong>
          </p>
          <div className="pill-row">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                className="pill pill--lg"
                aria-pressed={size === s}
                onClick={() => setSize((cur) => (cur === s ? null : s))}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="pdp__cta">
          <WhatsAppButton href={href} block magnetic>
            Enquire on WhatsApp
          </WhatsAppButton>
          <p className="pdp__note">
            Your choices are added to the message. We confirm price and availability on WhatsApp.
          </p>
        </div>

        <Accordion>
          <AccordionItem title="Product details" defaultOpen>
            <p>{product.description}</p>
            <ul>
              <li>Category: {categoryLabel}</li>
              <li>Colours: {product.colours.map((c) => c.name).join(", ")}</li>
              <li>Sizes: {product.sizes.join(", ")}</li>
            </ul>
          </AccordionItem>
          <AccordionItem title="How ordering works">
            <p>Tap Enquire on WhatsApp and send the prefilled message. We reply with price, availability and how to get it from one of our branches.</p>
          </AccordionItem>
          <AccordionItem title="Visit a branch">
            <p>You can see and try this in store. Find the nearest of our three Salem branches.</p>
            <ButtonLink href="/branches" variant="ghost-dark" className="btn--small">
              View branches
            </ButtonLink>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="pdp-bar">
        <div>
          <p className="pdp-bar__name">{product.name}</p>
          <p className="pdp-bar__price">{price ?? "Price on WhatsApp"}</p>
        </div>
        <WhatsAppButton href={href} className="btn--small">
          Enquire
        </WhatsAppButton>
      </div>
    </div>
  );
}
