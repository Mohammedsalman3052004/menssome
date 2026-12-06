import type { Metadata } from "next";
import { WhatsAppButton } from "@/components/Button";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import { messages, siteConfig } from "@/config/site";
import { getFaqs } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { whatsAppFor } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Frequently asked questions",
  description: `Answers about ordering, prices, sizes, team jerseys and visiting Menssome Sports & Men's Wear in ${siteConfig.city}.`,
  path: "/faq",
});

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <PageHero title="FAQ" intro="Quick answers to the questions we hear most. Cannot find yours? Ask us on WhatsApp." />
      <section className="section container faq">
        <div className="accordion accordion--faq">
          {faqs.map((f, i) => (
            <details key={f.id} open={i === 0}>
              <summary>{f.question}</summary>
              <div className="accordion__body">
                <p>{f.answer}</p>
              </div>
            </details>
          ))}
        </div>
        <aside className="faq__ask">
          <h2 className="section-title">Still have a question?</h2>
          <p>Message us and we will reply as soon as we can.</p>
          <WhatsAppButton href={whatsAppFor(messages.contact)}>Ask on WhatsApp</WhatsAppButton>
        </aside>
      </section>
    </>
  );
}
