"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Props = {
  src: string;
  alt: string;
};

export default function AboutRevealImage({ src, alt }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const wrap = wrapRef.current;
    const parallax = parallaxRef.current;
    const img = imgRef.current;
    if (!wrap || !parallax || !img || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Initial reveal wipe
      gsap.fromTo(
        wrap,
        { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.4 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: {
            trigger: wrap,
            start: "top 88%",
            once: true,
          },
        },
      );

      // Subtle zoom-settle on reveal
      gsap.fromTo(
        img,
        { scale: 1.16 },
        {
          scale: 1.06,
          duration: 1.35,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrap,
            start: "top 88%",
            once: true,
          },
        },
      );

      // Smooth vertical parallax on scroll
      gsap.fromTo(
        parallax,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="split__media">
      <div
        ref={parallaxRef}
        style={{ position: "relative", width: "100%", height: "118%", top: "-9%", willChange: "transform" }}
      >
        <Image
          ref={imgRef}
          src={src}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 42vw, 100vw"
        />
      </div>
    </div>
  );
}
