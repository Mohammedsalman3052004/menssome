import type { Metadata } from "next";
import BranchList from "@/components/BranchList";
import { WhatsAppButton } from "@/components/Button";
import ContactForm from "@/components/ContactForm";
import { ArrowIcon, InstagramIcon, PhoneIcon } from "@/components/Icons";
import PageHero from "@/components/PageHero";
import { messages, siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { whatsAppFor } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: `Contact Menssome Sports & Men's Wear in ${siteConfig.city}. Send us a message via the contact form, chat on WhatsApp, call us or visit a branch.`,
  path: "/contact",
});

const TOPICS = [
  { label: "Jerseys & Team Kits", text: "Hi Menssome, I'd like to know about your jerseys. What's available?" },
  { label: "T-Shirts & Shirts", text: "Hi Menssome, I'd like to see your t-shirts and shirts. What's available?" },
  { label: "Team & Bulk Orders", text: messages.team },
  { label: "General Enquiry", text: messages.contact },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact"
        intro="Send us a message below, or reach us directly on WhatsApp for the fastest reply."
      >
        <WhatsAppButton href={whatsAppFor(messages.contact)} magnetic>
          Chat on WhatsApp
        </WhatsAppButton>
      </PageHero>

      <section className="section container contact-layout">
        <div className="contact-card">
          <p className="contact-card__eyebrow">Direct Enquiry</p>
          <h2 className="section-title">Send a message</h2>
          <p className="muted" style={{ marginTop: 8, marginBottom: 24 }}>
            Fill out the form and our team in {siteConfig.city} will call or WhatsApp you back.
          </p>
          <ContactForm />
        </div>

        <aside className="contact-side-card" aria-label="Quick contact options">
          <div>
            <p className="contact-card__eyebrow">Instant Chat</p>
            <h2 className="contact-side-card__title">WhatsApp Topics</h2>
            <p className="contact-side-card__sub">Pick a topic to start a pre-filled WhatsApp chat.</p>
            <ul className="contact-topics">
              {TOPICS.map((t) => (
                <li key={t.label}>
                  <a href={whatsAppFor(t.text)} target="_blank" rel="noopener noreferrer" className="contact-topic-link">
                    <span>{t.label}</span>
                    <ArrowIcon size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="contact-side-card__divider" />

          <div className="contact-direct-list">
            <p className="contact-card__eyebrow">Direct Channels</p>
            <a href={`tel:${siteConfig.phoneHref}`} className="contact-direct-item">
              <span className="contact-direct-icon" aria-hidden="true">
                <PhoneIcon size={18} />
              </span>
              <span>
                <small>Call us</small>
                <strong>{siteConfig.phoneDisplay}</strong>
              </span>
            </a>
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-direct-item"
            >
              <span className="contact-direct-icon" aria-hidden="true">
                <InstagramIcon size={18} />
              </span>
              <span>
                <small>Instagram</small>
                <strong>@{siteConfig.instagram.handle}</strong>
              </span>
            </a>
          </div>
        </aside>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section-title">Visit a branch</h2>
        </div>
        <BranchList variant="compact" />
      </section>
    </>
  );
}
