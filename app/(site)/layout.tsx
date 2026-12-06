import type { ReactNode } from "react";
import { Suspense } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PopupManager from "@/components/PopupManager";
import RouteLoader from "@/components/RouteLoader";
import SmoothScroll from "@/components/SmoothScroll";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { getCategories, getPopups } from "@/lib/catalog";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [categories, popups] = await Promise.all([getCategories(), getPopups()]);
  return (
    <>
      <AnnouncementBar />
      <Header categories={categories} />
      <main id="main">{children}</main>
      <Footer categories={categories} />
      <WhatsAppFloat />
      <SmoothScroll />
      <RouteLoader />
      <Suspense fallback={null}>
        <PopupManager popups={popups} />
      </Suspense>
    </>
  );
}
