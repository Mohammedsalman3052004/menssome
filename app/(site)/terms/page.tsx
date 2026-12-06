import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: `Terms and Conditions for using the ${siteConfig.name} website and ordering via WhatsApp.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageHero
        title="Terms & Conditions"
        intro={`Terms governing the use of the ${siteConfig.name} website and store enquiries.`}
      />

      <section className="section container prose legal-prose">
        <p>
          <strong>Effective Date:</strong> December 2026
        </p>
        <p>
          By accessing or using the {siteConfig.name} website, you agree to be bound by these Terms &amp; Conditions.
        </p>

        <h2>1. Catalogue &amp; Pricing</h2>
        <ul>
          <li>
            All prices displayed on this website are shown in Indian Rupees (INR) as indicative price ranges (for
            example, ₹200 to ₹400) unless otherwise noted.
          </li>
          <li>
            Final pricing, stock availability, sizes and colours are confirmed directly on WhatsApp or in person at our{" "}
            {siteConfig.city} branches before purchase.
          </li>
          <li>Product photos are for illustration; minor variations in shade or print may occur across batches.</li>
        </ul>

        <h2>2. Custom &amp; Team Orders</h2>
        <p>
          Custom-printed team jerseys (with specific names, numbers, logos or designs) are produced to order once you
          confirm the design, quantity and pricing on WhatsApp. Customised items cannot be cancelled or exchanged once
          printing has started.
        </p>

        <h2>3. Exchanges &amp; Returns</h2>
        <p>
          Standard, non-customised items may be exchanged at our branches within 7 days of purchase if unworn,
          unwashed and with original tags intact, subject to stock availability.
        </p>

        <h2>4. Intellectual Property</h2>
        <p>
          All branding, logos, text and original photography on this website belong to {siteConfig.name} and may not be
          reused without permission.
        </p>

        <h2>5. Changes to These Terms</h2>
        <p>
          We may update these Terms &amp; Conditions from time to time. Continued use of the website constitutes
          acceptance of the updated terms. Questions? Visit our{" "}
          <Link href="/contact" className="text-link">
            Contact page
          </Link>
          .
        </p>
      </section>
    </>
  );
}
