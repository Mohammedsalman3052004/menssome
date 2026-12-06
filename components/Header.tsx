"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";
import { messages, siteConfig } from "@/config/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { lockScroll } from "@/lib/lenis";
import { whatsAppFor } from "@/lib/whatsapp";
import { ChevronIcon, CloseIcon, MenuIcon, WhatsAppIcon } from "./Icons";

const NAV = [
  { label: "Jerseys", href: "/category/jerseys" },
  { label: "T-Shirts", href: "/category/t-shirts" },
  { label: "Shirts", href: "/category/shirts" },
  { label: "Team Orders", href: "/team-orders" },
  { label: "Branches", href: "/branches" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export default function Header({ categories }: { categories: Category[] }) {
  const mobileLinks = [
    { label: "Shop all", href: "/shop" },
    ...categories.map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
    { label: "Team Orders", href: "/team-orders" },
    { label: "Branches", href: "/branches" },
    { label: "FAQ", href: "/faq" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hasOpenedMenu = useRef(false);
  const headerRef = useRef<HTMLElement>(null);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const diff = y - last;
      if (Math.abs(diff) < 6) return;
      setHidden(y > 140 && diff > 0);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change.
  useEffect(() => {
    setMegaOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Mega menu: Escape and outside click.
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [megaOpen]);

  // Mobile menu animation.
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const items = el.querySelectorAll("[data-menu-item]");

    if (menuOpen) {
      hasOpenedMenu.current = true;
      lockScroll(true);
      gsap.set(el, { visibility: "visible" });
      if (prefersReducedMotion()) {
        gsap.set(el, { yPercent: 0 });
        gsap.set(items, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(el, { yPercent: -100 }, { yPercent: 0, duration: 0.6, ease: "power4.out" });
        gsap.fromTo(
          items,
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.045, delay: 0.18, ease: "power3.out" },
        );
      }
    } else if (hasOpenedMenu.current) {
      lockScroll(false);
      gsap.to(el, {
        yPercent: -100,
        duration: prefersReducedMotion() ? 0 : 0.45,
        ease: "power3.in",
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
        },
      });
    }
    return () => {
      gsap.killTweensOf([el, items]);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => () => lockScroll(false), []);

  const openMega = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  }, []);
  const closeMega = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header
        ref={headerRef}
        className="site-header"
        data-hidden={hidden && !megaOpen && !menuOpen ? "true" : "false"}
        data-menu-open={menuOpen ? "true" : "false"}
      >
        <div className="site-header__bar">
          <Link href="/" className="wordmark" aria-label={`${siteConfig.name}, home`}>
            <span className="wordmark__name">MENSSOME</span>
            <span className="wordmark__sub">Sports &amp; Men&rsquo;s Wear</span>
          </Link>

          <nav className="site-nav" aria-label="Main">
            <ul>
              <li onMouseEnter={openMega} onMouseLeave={closeMega}>
                <button
                  type="button"
                  className={`site-nav__link site-nav__trigger ${isActive("/shop") ? "is-active" : ""}`}
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  onClick={() => setMegaOpen((v) => !v)}
                  onFocus={openMega}
                >
                  Shop
                  <ChevronIcon className={megaOpen ? "is-flipped" : ""} />
                </button>
              </li>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`site-nav__link ${isActive(item.href) ? "is-active" : ""}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__actions">
            <a
              href={whatsAppFor(messages.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--small header-cta"
            >
              <WhatsAppIcon size={16} />
              <span>Chat on WhatsApp</span>
            </a>
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          id="mega-menu"
          className="mega"
          data-open={megaOpen ? "true" : "false"}
          onMouseEnter={openMega}
          onMouseLeave={closeMega}
        >
          <div className="mega__inner">
            <div className="mega__cols">
              {categories.map((cat) => (
                <div key={cat.slug} className="mega__col">
                  <Link href={`/category/${cat.slug}`} className="mega__title" tabIndex={megaOpen ? 0 : -1}>
                    {cat.name}
                  </Link>
                  <ul>
                    {cat.subcategories.map((sub) => (
                      <li key={sub.slug}>
                        <Link href={`/category/${cat.slug}?sub=${sub.slug}`} tabIndex={megaOpen ? 0 : -1}>
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link href="/shop" className="mega__feature" tabIndex={megaOpen ? 0 : -1}>
              <Image
                src={categories[0]?.image ?? "/categories/jerseys.jpg"}
                alt=""
                fill
                sizes="280px"
                className="mega__feature-img"
              />
              <span className="mega__feature-label">Shop everything</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile menu lives outside the header so position:fixed is relative to the viewport */}
      <div ref={menuRef} className="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
        <nav aria-label="Mobile">
          <ul>
            {mobileLinks.map((item) => (
              <li key={item.href} data-menu-item>
                <Link href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu__foot" data-menu-item>
          <a
            href={whatsAppFor(messages.general)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary btn--block"
          >
            <WhatsAppIcon size={18} />
            <span>Chat on WhatsApp</span>
          </a>
          <a href={`tel:${siteConfig.phoneHref}`} className="mobile-menu__phone">
            {siteConfig.phoneDisplay}
          </a>
        </div>
      </div>
    </>
  );
}
