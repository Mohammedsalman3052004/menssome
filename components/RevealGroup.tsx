"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion, registerGsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Props = { children: ReactNode; className?: string };

/**
 * Staggered reveal for the direct children of a group, once, as they scroll into view.
 * Children start hidden through CSS (.js .reveal-group > *) so there is no flash before hydration.
 */
export default function RevealGroup({ children, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = Array.from(el.children) as HTMLElement[];
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out", overwrite: true }),
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`reveal-group ${className}`.trim()}>
      {children}
    </div>
  );
}
