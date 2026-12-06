import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/whatsapp";

type MetaArgs = {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
};

export function buildMetadata({ title, description, path = "/", image, noIndex }: MetaArgs): Metadata {
  const desc = description ?? siteConfig.description;
  const img = absoluteUrl(image ?? "/brand/og.jpg");
  return {
    title,
    description: desc,
    alternates: { canonical: absoluteUrl(path) },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description: desc,
      url: absoluteUrl(path),
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [{ url: img, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [img] },
  };
}
