import AnnouncementBar from "@/components/AnnouncementBar";
import { ButtonLink, WhatsAppButton } from "@/components/Button";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { messages } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { whatsAppFor } from "@/lib/whatsapp";

/** Shown for web addresses that do not exist at all. */
export default async function GlobalNotFound() {
  const categories = await getCategories();
  return (
    <>
      <AnnouncementBar />
      <Header categories={categories} />
      <main id="main">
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
      </main>
      <Footer categories={categories} />
    </>
  );
}
