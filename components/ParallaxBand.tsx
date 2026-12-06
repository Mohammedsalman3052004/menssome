"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Props = { image: string; alt?: string; children: ReactNode };

export default function ParallaxBand({ image, alt = "", children }: Props) {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    const m = media.current;
    if (!el || !m || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        m,
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="band">
      <div ref={media} className="band__media">
        <Image src={image} alt={alt} fill sizes="100vw" className="band__img" />
      </div>
      <div className="band__scrim" aria-hidden="true" />
      <div className="band__inner container">{children}</div>
    </section>
  );
}
