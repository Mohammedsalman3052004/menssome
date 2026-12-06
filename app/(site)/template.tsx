"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion, registerGsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

let firstRender = true;

/** Short fade-and-lift when moving between pages. Skipped on the very first load. */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    if (firstRender) {
      firstRender = false;
      return;
    }
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(
      el,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "transform,opacity",
        onComplete: () => ScrollTrigger.refresh(),
      },
    );
  }, []);

  return <div ref={ref}>{children}</div>;
}
