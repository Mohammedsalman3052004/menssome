import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}, ${siteConfig.city}.`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        title="Privacy Policy"
        intro={`How ${siteConfig.name} collects, uses and protects your information.`}
      />

      <section className="section container prose legal-prose">
        <p>
          <strong>Effective Date:</strong> December 2026
        </p>
        <p>
          {siteConfig.name} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) operates this website to showcase
          our men&rsquo;s wear, jerseys, sportswear and accessories available across our branches in {siteConfig.city},{" "}
          {siteConfig.region}.
        </p>

        <h2>1. Information We Collect</h2>
        <p>We only collect personal information that you voluntarily provide to us, such as:</p>
        <ul>
          <li>
            <strong>Contact Form Submissions:</strong> Your name, phone/WhatsApp number, optional email address, enquiry
            topic and message when you submit our Contact Us form.
          </li>
          <li>
            <strong>WhatsApp Enquiries:</strong> Any details you choose to share with us directly over WhatsApp when
            enquiring about products, sizes, colours or custom team orders.
          </li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>To respond to your product, pricing, availability and team-order enquiries.</li>
          <li>To coordinate store pickup or order preparation at our {siteConfig.city} branches.</li>
          <li>To improve our catalogue and customer service.</li>
        </ul>
        <p>We do not sell, rent or trade your personal information to third parties.</p>

        <h2>3. Data Storage &amp; Security</h2>
        <p>
          Contact form submissions are stored securely in our database (powered by Supabase) and accessed only by
          authorized {siteConfig.shortName} staff to reply to your enquiry.
        </p>

        <h2>4. Third-Party Links</h2>
        <p>
          Our website contains links to external services such as WhatsApp, Instagram and Google Maps. Please note that
          those platforms have their own privacy policies and terms.
        </p>

        <h2>5. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy or would like us to delete your contact message, please
          call us at <a href={`tel:${siteConfig.phoneHref}`}>{siteConfig.phoneDisplay}</a> or visit our{" "}
          <Link href="/contact" className="text-link">
            Contact page
          </Link>
          .
        </p>
      </section>
    </>
  );
}
