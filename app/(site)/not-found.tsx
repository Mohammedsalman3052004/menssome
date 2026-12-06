import { ButtonLink, WhatsAppButton } from "@/components/Button";
import { messages } from "@/config/site";
import { whatsAppFor } from "@/lib/whatsapp";

export default function NotFound() {
  return (
    <section className="notfound container">
      <h1 className="page-hero__title">Page not found</h1>
      <p className="page-hero__intro">That page doesn&rsquo;t exist or has moved. Try the shop, or ask us directly.</p>
      <div className="page-hero__actions">
        <ButtonLink href="/shop" variant="dark">
          Go to shop
        </ButtonLink>
        <WhatsAppButton href={whatsAppFor(messages.general)}>Ask on WhatsApp</WhatsAppButton>
      </div>
    </section>
  );
}
