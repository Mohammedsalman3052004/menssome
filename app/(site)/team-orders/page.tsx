import type { Metadata } from "next";
import Image from "next/image";
import { WhatsAppButton } from "@/components/Button";
import PageHero from "@/components/PageHero";
import { messages, siteConfig } from "@/config/site";
import { getSiteImages } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { whatsAppFor } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: `Custom team jerseys in ${siteConfig.city}`,
  description: `Order matching jerseys for your club, school, college or tournament team from Menssome, ${siteConfig.city}. Send your design on WhatsApp.`,
  path: "/team-orders",
  image: "/brand/team-orders.jpg",
});

const STEPS = [
  { title: "Send your idea", text: "Message us your design, colours, team name and any logos. A photo or sketch is enough." },
  { title: "Confirm the details", text: "Share names, numbers, sizes and quantity. We confirm price and timing before anything starts." },
  { title: "Collect at a branch", text: "When your set is ready, pick it up from the branch that suits you." },
];

export default async function TeamOrdersPage() {
  const images = await getSiteImages();
  const href = whatsAppFor(messages.team);
  return (
    <>
      <PageHero
        title="Team & bulk orders"
        intro="Matching jerseys for clubs, schools, colleges and tournaments, made to your design."
      >
        <WhatsAppButton href={href} magnetic>
          Start your team order
        </WhatsAppButton>
      </PageHero>

      <section className="section container split">
        <div className="split__media">
          <Image src={images.team_orders} alt="Custom team jerseys" fill sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
        <div className="split__text">
          <h2 className="section-title">How it works</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="steps__num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="muted">Ask us about minimum quantities, fabrics and printing options. We reply on WhatsApp.</p>
          <div className="split__cta">
            <WhatsAppButton href={href}>Message us on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </section>
    </>
  );
}
