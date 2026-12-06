"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { messages } from "@/config/site";
import type { Category, Product } from "@/lib/types";
import { whatsAppFor } from "@/lib/whatsapp";
import { WhatsAppButton } from "./Button";
import ProductGrid from "./ProductGrid";

type Props = { category: Category; products: Product[] };

export default function CategoryProducts({ category, products }: Props) {
  const params = useSearchParams();
  const initial = params.get("sub");
  const valid = category.subcategories.some((s) => s.slug === initial);
  const [sub, setSub] = useState<string>(valid && initial ? initial : "all");

  const shown = sub === "all" ? products : products.filter((p) => p.subcategory === sub);
  const chips = [{ slug: "all", name: "All" }, ...category.subcategories];

  return (
    <>
      <div className="chips" role="group" aria-label={`${category.name} types`}>
        {chips.map((c) => (
          <button
            key={c.slug}
            type="button"
            className="chip"
            aria-pressed={sub === c.slug}
            onClick={() => setSub(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ProductGrid key={sub} products={shown} priorityCount={4} />
      ) : (
        <div className="empty">
          <p>Nothing listed here yet. Ask us, we may have it in store.</p>
          <WhatsAppButton href={whatsAppFor(messages.category, { category: category.name })}>
            Ask on WhatsApp
          </WhatsAppButton>
        </div>
      )}
    </>
  );
}
