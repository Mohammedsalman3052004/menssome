"use client";

import Link from "next/link";
import { Children, useRef, type ReactNode } from "react";
import { gsap, registerGsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { ArrowIcon } from "./Icons";

type Props = { title: string; href: string; linkLabel: string; children: ReactNode };

/**
 * Product strip. Desktop: the section pins and scrolls sideways as you scroll down.
 * Mobile / reduced motion: a normal swipeable row.
 */
export default function HorizontalStrip({ title, href, linkLabel, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const sec = section.current;
    const tr = track.current;
    if (!sec || !tr) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, tr.scrollWidth - sec.clientWidth);
      if (distance() < 8) return;
      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={section} className="hstrip" aria-labelledby="hstrip-title">
      <div className="hstrip__head container">
        <h2 id="hstrip-title" className="section-title">
          {title}
        </h2>
        <Link href={href} className="text-link">
          {linkLabel}
          <ArrowIcon />
        </Link>
      </div>
      <div className="hstrip__viewport">
        <div ref={track} className="hstrip__track">
          {Children.map(children, (child) => (
            <div className="hstrip__item">{child}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
