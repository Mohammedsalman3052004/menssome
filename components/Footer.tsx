import Link from "next/link";
import { branches, messages, siteConfig } from "@/config/site";
import type { Category } from "@/lib/types";
import { whatsAppFor } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "./Icons";

export default function Footer({ categories }: { categories: Category[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="site-footer__top container">
        <div className="site-footer__brand">
          <p className="site-footer__wordmark">MENSSOME</p>
          <p className="site-footer__lead">
            Jerseys, sportswear, tees and shirts. Three branches in {siteConfig.city}, {siteConfig.region}.
          </p>
          <div className="site-footer__social">
            <a
              href={whatsAppFor(messages.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--small"
            >
              <WhatsAppIcon size={16} />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--light btn--small"
            >
              <InstagramIcon size={16} />
              <span>@{siteConfig.instagram.handle}</span>
            </a>
          </div>
        </div>

        <nav className="site-footer__col" aria-label="Shop">
          <h2>Shop</h2>
          <ul>
            <li>
              <Link href="/shop">All products</Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Company">
          <h2>Menssome</h2>
          <ul>
            <li>
              <Link href="/team-orders">Team &amp; bulk orders</Link>
            </li>
            <li>
              <Link href="/branches">Branches</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
            <li>
              <Link href="/contact">Contact</Link>
            </li>
            <li>
              <Link href="/privacy-policy">Privacy Policy</Link>
            </li>
            <li>
              <Link href="/terms">Terms &amp; Conditions</Link>
            </li>
          </ul>
        </nav>

        <div className="site-footer__col">
          <h2>Visit us</h2>
          <ul>
            {branches.map((b) => (
              <li key={b.id}>
                <Link href="/branches">{b.name}</Link>
              </li>
            ))}
            <li>
              <a href={`tel:${siteConfig.phoneHref}`}>{siteConfig.phoneDisplay}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="site-footer__bottom container">
        <p>
          &copy; {year} {siteConfig.name}, {siteConfig.city}.
        </p>
        <p>Prices and availability are confirmed on WhatsApp.</p>
      </div>
    </footer>
  );
}
