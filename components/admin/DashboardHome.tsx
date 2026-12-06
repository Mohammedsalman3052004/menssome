"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAdmin } from "./context";

type Counts = { products: number; categories: number; popups: number; faqs: number; unread: number };

export default function DashboardHome() {
  const { db, email } = useAdmin();
  const [c, setC] = useState<Counts | null>(null);

  useEffect(() => {
    const count = async (table: string, filter?: [string, boolean]) => {
      let q = db.from(table).select("*", { count: "exact", head: true });
      if (filter) q = q.eq(filter[0], filter[1]);
      return (await q).count ?? 0;
    };
    Promise.all([count("products"), count("categories"), count("popups", ["is_active", true]), count("faqs"), count("contact_messages", ["is_read", false])]).then(
      ([products, categories, popups, faqs, unread]) => setC({ products, categories, popups, faqs, unread }),
    );
  }, [db]);

  const cards = [
    { href: "/admin/products", label: "Products", value: c?.products, text: "Add, edit prices and photos" },
    { href: "/admin/categories", label: "Categories", value: c?.categories, text: "Organise the shop" },
    { href: "/admin/popups", label: "Live popups", value: c?.popups, text: "Offers and new arrivals" },
    { href: "/admin/faqs", label: "FAQs", value: c?.faqs, text: "Edit the FAQ page" },
    { href: "/admin/messages", label: "Unread messages", value: c?.unread, text: "From the contact form" },
    { href: "/admin/site-photos", label: "Site photos", value: undefined, text: "Banner and band images" },
  ];

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Signed in as {email}. Changes you save go live on the website within a few seconds.</p>
        </div>
      </header>
      <div className="adm-grid adm-grid--stats">
        {cards.map((x) => (
          <Link key={x.href} href={x.href} className="adm-stat">
            <span>{x.label}</span>
            <strong>{x.value ?? "–"}</strong>
            <small>{x.text}</small>
          </Link>
        ))}
      </div>
    </>
  );
}
