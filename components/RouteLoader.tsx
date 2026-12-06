"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLoader from "./BrandLoader";

const OVERLAY_DELAY = 260; // quick navigations never flash the loader
const MIN_VISIBLE = 420; // once shown, keep it long enough to look intentional

/** Thin progress bar for every internal navigation, plus the branded full-screen loader when a page is slow. */
export default function RouteLoader() {
  const pathname = usePathname();
  const [bar, setBar] = useState<"idle" | "running" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [overlay, setOverlay] = useState(false);
  const overlayTimer = useRef<number | null>(null);
  const tick = useRef<number | null>(null);
  const failSafe = useRef<number | null>(null);
  const shownAt = useRef(0);
  const current = useRef(pathname);

  useEffect(() => {
    const clear = () => {
      if (overlayTimer.current) window.clearTimeout(overlayTimer.current);
      if (tick.current) window.clearInterval(tick.current);
      if (failSafe.current) window.clearTimeout(failSafe.current);
    };

    const finish = () => {
      clear();
      setProgress(100);
      setBar("done");
      const wait = overlayShown() ? Math.max(0, MIN_VISIBLE - (Date.now() - shownAt.current)) : 0;
      window.setTimeout(() => {
        setOverlay(false);
        window.setTimeout(() => {
          setBar("idle");
          setProgress(0);
        }, 250);
      }, wait);
    };
    const overlayShown = () => shownAt.current > 0;

    const start = () => {
      clear();
      shownAt.current = 0;
      setBar("running");
      setProgress(8);
      tick.current = window.setInterval(() => setProgress((p) => (p < 88 ? p + (90 - p) * 0.08 : p)), 160);
      overlayTimer.current = window.setTimeout(() => {
        shownAt.current = Date.now();
        setOverlay(true);
      }, OVERLAY_DELAY);
      failSafe.current = window.setTimeout(finish, 12000);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === current.current) return;
      start();
    };

    document.addEventListener("click", onClick, true);
    if (current.current !== pathname) {
      current.current = pathname;
      finish();
    }
    return () => {
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);

  return (
    <>
      <div className={`topbar topbar--${bar}`} aria-hidden="true">
        <span style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
      <div className={`loader-overlay ${overlay ? "is-on" : ""}`} aria-hidden={!overlay}>
        {overlay ? <BrandLoader /> : null}
      </div>
    </>
  );
}
