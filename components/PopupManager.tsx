"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { lockScroll } from "@/lib/lenis";
import type { Popup } from "@/lib/types";
import { CloseIcon } from "./Icons";

const FIRST_DELAY = 3000; // quiet for 3 seconds after the visitor arrives
const REPEAT_MIN = 20000; // after closing, the next popup comes back in 20 to 25 seconds
const REPEAT_MAX = 25000;

/**
 * Shows the admin's popups one after another (looping through them).
 * 3s after arrival -> popup. Closed -> next popup after 20-25s. And so on.
 */
export default function PopupManager({ popups }: { popups: Popup[] }) {
  const [active, setActive] = useState<Popup | null>(null);
  const index = useRef(0);
  const timer = useRef<number | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const schedule = useCallback(
    (delay: number) => {
      if (!popups.length) return;
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setActive(popups[index.current % popups.length]);
        index.current += 1;
      }, delay);
    },
    [popups],
  );

  useEffect(() => {
    // count the 3 seconds from when the page started loading, not from when scripts finished
    schedule(Math.max(400, FIRST_DELAY - performance.now()));
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [schedule]);

  const close = useCallback(() => {
    setActive(null);
    schedule(REPEAT_MIN + Math.random() * (REPEAT_MAX - REPEAT_MIN));
  }, [schedule]);

  useEffect(() => {
    if (!active) return;
    lockScroll(true);
    closeBtn.current?.focus();
    if (card.current && !prefersReducedMotion()) {
      gsap.fromTo(card.current, { opacity: 0, y: 28, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [active, close]);

  if (!active) return null;

  const hasImage = Boolean(active.imageUrl);
  const external = active.buttonUrl?.startsWith("http");

  return (
    <div className="popup" role="dialog" aria-modal="true" aria-label={active.name || "Offer"}>
      <button type="button" className="popup__scrim" tabIndex={-1} aria-label="Close" onClick={close} />
      <div ref={card} className="popup__card" style={active.imageWidth ? { width: `min(${active.imageWidth}px, 92vw)` } : undefined}>
        <button ref={closeBtn} type="button" className="popup__close" aria-label="Close offer" onClick={close}>
          <CloseIcon size={20} />
        </button>
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="popup__img"
            src={active.imageUrl as string}
            alt=""
            style={{ width: "100%", height: active.imageHeight ? `${active.imageHeight}px` : "auto" }}
          />
        ) : null}
        {active.text || active.buttonLabel ? (
          <div className="popup__body">
            {active.text ? <p className="popup__text">{active.text}</p> : null}
            {active.buttonLabel && active.buttonUrl ? (
              <a
                href={active.buttonUrl}
                className="btn btn--primary btn--small"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onClick={close}
              >
                <span>{active.buttonLabel}</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
