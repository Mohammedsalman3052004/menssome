"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { messages } from "@/config/site";
import { SIZE_ORDER } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { lockScroll } from "@/lib/lenis";
import { whatsAppFor } from "@/lib/whatsapp";
import { WhatsAppButton } from "./Button";
import { CloseIcon, FilterIcon } from "./Icons";
import ProductGrid from "./ProductGrid";

const PAGE_SIZE = 12;

type SortKey = "featured" | "newest" | "name" | "price-asc" | "price-desc";
const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "New arrivals first" },
  { key: "name", label: "Name A to Z" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
];

function parseList(value: string | null): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

type Props = { products: Product[]; categories: Category[] };

export default function ShopClient({ products, categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const selCategories = parseList(params.get("category"));
  const selSizes = parseList(params.get("size"));
  const selColours = parseList(params.get("colour"));
  const sortParam = params.get("sort");
  const sort: SortKey = SORTS.some((s) => s.key === sortParam) ? (sortParam as SortKey) : "featured";

  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  const allSizes = useMemo(() => {
    const set = new Set(products.flatMap((p) => p.sizes));
    return SIZE_ORDER.filter((s) => set.has(s));
  }, [products]);

  const allColours = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => p.colours.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map, ([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter(
      (p) =>
        (!selCategories.length || selCategories.includes(p.category)) &&
        (!selSizes.length || p.sizes.some((s) => selSizes.includes(s))) &&
        (!selColours.length || p.colours.some((c) => selColours.includes(c.name))),
    );
    const sorted = [...list];
    if (sort === "featured") sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    if (sort === "newest") sorted.sort((a, b) => Number(b.badge === "New") - Number(a.badge === "New"));
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    const low = (p: Product) => p.priceMin ?? p.priceMax ?? Number.MAX_SAFE_INTEGER;
    if (sort === "price-asc") sorted.sort((a, b) => low(a) - low(b));
    if (sort === "price-desc") sorted.sort((a, b) => (b.priceMax ?? b.priceMin ?? -1) - (a.priceMax ?? a.priceMin ?? -1));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, params.toString()]);

  function setParam(key: string, values: string[]) {
    const next = new URLSearchParams(params.toString());
    if (values.length) next.set(key, values.join(","));
    else next.delete(key);
    if (key === "sort" && values[0] === "featured") next.delete("sort");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setVisible(PAGE_SIZE);
  }

  function toggle(key: string, current: string[], value: string) {
    setParam(key, current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  }

  function clearAll() {
    router.replace(pathname, { scroll: false });
    setVisible(PAGE_SIZE);
  }

  const activeCount = selCategories.length + selSizes.length + selColours.length;

  useEffect(() => {
    lockScroll(sheetOpen);
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  useEffect(() => () => lockScroll(false), []);

  const countFor = (slug: string) => products.filter((p) => p.category === slug).length;

  const filterPanel = (
    <div className="filters__body">
      <fieldset className="filters__group">
        <legend>Category</legend>
        <ul>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                className="check"
                aria-pressed={selCategories.includes(c.slug)}
                onClick={() => toggle("category", selCategories, c.slug)}
              >
                <span className="check__box" aria-hidden="true" />
                <span>{c.name}</span>
                <span className="check__count">{countFor(c.slug)}</span>
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Size</legend>
        <div className="pill-row">
          {allSizes.map((s) => (
            <button
              key={s}
              type="button"
              className="pill"
              aria-pressed={selSizes.includes(s)}
              onClick={() => toggle("size", selSizes, s)}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Colour</legend>
        <div className="swatch-row">
          {allColours.map((c) => (
            <button
              key={c.name}
              type="button"
              className="swatch"
              aria-pressed={selColours.includes(c.name)}
              aria-label={c.name}
              title={c.name}
              style={{ background: c.hex }}
              onClick={() => toggle("colour", selColours, c.name)}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );

  const shown = filtered.slice(0, visible);

  return (
    <div className="shop container">
      <aside className="filters filters--desktop" aria-label="Filters">
        <div className="filters__head">
          <h2>Filters</h2>
          {activeCount ? (
            <button type="button" className="text-btn" onClick={clearAll}>
              Clear all
            </button>
          ) : null}
        </div>
        {filterPanel}
      </aside>

      <div className="shop__main">
        <div className="shop__bar">
          <button type="button" className="btn btn--ghost-dark btn--small shop__filter-btn" onClick={() => setSheetOpen(true)}>
            <FilterIcon size={16} />
            <span>Filters{activeCount ? ` (${activeCount})` : ""}</span>
          </button>
          <p className="shop__count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
          <label className="shop__sort">
            <span className="visually-hidden">Sort by</span>
            <select value={sort} onChange={(e) => setParam("sort", [e.target.value])}>
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {activeCount ? (
          <ul className="active-filters">
            {selCategories.map((v) => (
              <li key={`c-${v}`}>
                <button type="button" onClick={() => toggle("category", selCategories, v)}>
                  {categories.find((c) => c.slug === v)?.name ?? v}
                  <CloseIcon size={12} />
                  <span className="visually-hidden">remove filter</span>
                </button>
              </li>
            ))}
            {selSizes.map((v) => (
              <li key={`s-${v}`}>
                <button type="button" onClick={() => toggle("size", selSizes, v)}>
                  Size {v}
                  <CloseIcon size={12} />
                  <span className="visually-hidden">remove filter</span>
                </button>
              </li>
            ))}
            {selColours.map((v) => (
              <li key={`k-${v}`}>
                <button type="button" onClick={() => toggle("colour", selColours, v)}>
                  {v}
                  <CloseIcon size={12} />
                  <span className="visually-hidden">remove filter</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {shown.length ? (
          <>
            <ProductGrid products={shown} priorityCount={4} />
            {visible < filtered.length ? (
              <div className="load-more">
                <button type="button" className="btn btn--dark" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  <span>Load more</span>
                </button>
                <p>
                  Showing {shown.length} of {filtered.length}
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <div className="empty">
            <p>No products match these filters.</p>
            <div className="empty__actions">
              <button type="button" className="btn btn--dark" onClick={clearAll}>
                <span>Clear filters</span>
              </button>
              <WhatsAppButton href={whatsAppFor(messages.noResults)}>Ask on WhatsApp</WhatsAppButton>
            </div>
          </div>
        )}
      </div>

      {/* Mobile bottom sheet */}
      <div className={`sheet ${sheetOpen ? "is-open" : ""}`} aria-hidden={!sheetOpen}>
        <button type="button" className="sheet__scrim" tabIndex={-1} aria-label="Close filters" onClick={() => setSheetOpen(false)} />
        <div className="sheet__panel" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="sheet__head">
            <h2>Filters</h2>
            <button type="button" className="icon-btn" aria-label="Close filters" onClick={() => setSheetOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          {filterPanel}
          <div className="sheet__foot">
            <button type="button" className="btn btn--ghost-dark" onClick={clearAll}>
              <span>Clear</span>
            </button>
            <button type="button" className="btn btn--dark" onClick={() => setSheetOpen(false)}>
              <span>Show {filtered.length}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
