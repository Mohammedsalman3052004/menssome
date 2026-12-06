import type { Metadata } from "next";
import BranchList from "@/components/BranchList";
import PageHero from "@/components/PageHero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: `Branches in ${siteConfig.city}`,
  description: `Find a Menssome Sports & Men's Wear branch in ${siteConfig.city}, ${siteConfig.region}. Call, message on WhatsApp or get directions.`,
  path: "/branches",
});

export default function BranchesPage() {
  return (
    <>
      <PageHero
        title={`Our ${siteConfig.city} branches`}
        intro="Visit any of our three branches to see the range, try sizes and pick up your order."
      />
      <section className="section container">
        <BranchList />
      </section>
    </>
  );
}
