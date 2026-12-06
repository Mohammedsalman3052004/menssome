"use client";

import Image from "next/image";
import { useRef } from "react";
import { messages } from "@/config/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { whatsAppFor } from "@/lib/whatsapp";
import { ButtonLink, WhatsAppButton } from "./Button";

const LINES = ["Sports.", "Street.", "Salem."];

export default function Hero({ image = "/brand/hero-jersey-v4.jpg" }: { image?: string }) {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.to(".hero__media", { scale: 1, duration: 1.8, ease: "power2.out" }, 0)
        .to(".hero__line", { y: 0, duration: 1.05, stagger: 0.11 }, 0.1)
        .to(".hero__side", { opacity: 1, y: 0, duration: 0.9 }, 0.65);
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <Image
          src={image}
          alt="Menssome jersey collection"
          fill
          priority
          quality={95}
          sizes="100vw"
          className="hero__img"
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__inner container">
        <h1 id="hero-title" className="hero__title">
          <span className="visually-hidden">Sportswear and street style in Salem. </span>
          {LINES.map((line) => (
            <span key={line} className="hero__mask" aria-hidden="true">
              <span className="hero__line">{line}</span>
            </span>
          ))}
        </h1>
        <div className="hero__side">
          <div className="hero__cta">
            <WhatsAppButton href={whatsAppFor(messages.home)} magnetic>
              Shop on WhatsApp
            </WhatsAppButton>
            <ButtonLink href="/shop" variant="ghost" magnetic>
              Explore collections
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
