"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SIZE_ORDER, formatPriceRange, slugify } from "@/lib/format";
import type { Colour, Subcategory } from "@/lib/types";
import { useAdmin } from "./context";
import { Drawer, Field, ImageListField, Switch } from "./ui";

type Row = {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string | null;
  images: string[];
  colours: Colour[];
  sizes: string[];
  price_min: number | null;
  price_max: number | null;
  badge: string | null;
  featured: boolean;
  is_active: boolean;
  description: string | null;
  sort_order: number;
};
type Cat = { slug: string; name: string; subcategories: Subcategory[] };

type Draft = {
  id?: string;
  name: string;
  slug: string;
  slugTouched: boolean;
  category: string;
  subcategory: string;
  images: string[];
  colours: Colour[];
  sizes: string[];
  priceMin: string;
  priceMax: string;
  badge: string;
  featured: boolean;
  is_active: boolean;
  description: string;
  sort_order: number;
};

const blank = (category: string): Draft => ({
  name: "",
  slug: "",
  slugTouched: false,
  category,
  subcategory: "",
  images: [],
  colours: [{ name: "", hex: "#111111" }],
  sizes: [],
  priceMin: "",
  priceMax: "",
  badge: "",
  featured: false,
  is_active: true,
  description: "",
  sort_order: 0,
});

export default function ProductsAdmin() {
  const { db, notify, publish } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [customSize, setCustomSize] = useState("");

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      db.from("products").select("*").order("sort_order").order("created_at", { ascending: false }),
      db.from("categories").select("slug,name,subcategories").order("sort_order"),
    ]);
    if (p.error) notify(p.error.message, "error");
    setRows((p.data as Row[]) ?? []);
    setCats((c.data as Cat[]) ?? []);
    setLoading(false);
  }, [db, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const catName = (slug: string) => cats.find((c) => c.slug === slug)?.name ?? slug;

  const shown = useMemo(
    () =>
      rows.filter(
        (r) => (!catFilter || r.category === catFilter) && (!q || r.name.toLowerCase().includes(q.toLowerCase())),
      ),
    [rows, q, catFilter],
  );

  const openNew = () => setDraft(blank(cats[0]?.slug ?? ""));
  const openEdit = (r: Row) =>
    setDraft({
      id: r.id,
      name: r.name,
      slug: r.slug,
      slugTouched: true,
      category: r.category,
      subcategory: r.subcategory ?? "",
      images: r.images ?? [],
      colours: r.colours?.length ? r.colours : [{ name: "", hex: "#111111" }],
      sizes: r.sizes ?? [],
      priceMin: r.price_min?.toString() ?? "",
      priceMax: r.price_max?.toString() ?? "",
      badge: r.badge ?? "",
      featured: r.featured,
      is_active: r.is_active,
      description: r.description ?? "",
      sort_order: r.sort_order,
    });

  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) return notify("Please enter the product name.", "error");
    if (!draft.slug.trim()) return notify("Please enter a web address (slug).", "error");
    if (!draft.category) return notify("Please choose a category.", "error");
    const min = draft.priceMin === "" ? null : Number(draft.priceMin);
    const max = draft.priceMax === "" ? null : Number(draft.priceMax);
    if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0)))
      return notify("Prices must be numbers.", "error");
    if (min !== null && max !== null && min > max) return notify("The lowest price cannot be higher than the highest price.", "error");

    const payload = {
      name: draft.name.trim(),
      slug: slugify(draft.slug),
      category: draft.category,
      subcategory: draft.subcategory,
      images: draft.images,
      colours: draft.colours.filter((c) => c.name.trim()),
      sizes: draft.sizes,
      price_min: min,
      price_max: max,
      badge: draft.badge || null,
      featured: draft.featured,
      is_active: draft.is_active,
      description: draft.description,
      sort_order: draft.sort_order,
    };
    setSaving(true);
    const { error } = draft.id
      ? await db.from("products").update(payload).eq("id", draft.id)
      : await db.from("products").insert(payload);
    setSaving(false);
    if (error) return notify(error.code === "23505" ? "That web address is already used by another product." : error.message, "error");
    notify(draft.id ? "Product updated." : "Product added.");
    setDraft(null);
    await load();
    void publish();
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete "${r.name}"? This cannot be undone.`)) return;
    const { error } = await db.from("products").delete().eq("id", r.id);
    if (error) return notify(error.message, "error");
    notify("Product deleted.");
    await load();
    void publish();
  }

  async function toggleActive(r: Row) {
    const { error } = await db.from("products").update({ is_active: !r.is_active }).eq("id", r.id);
    if (error) return notify(error.message, "error");
    await load();
    void publish();
  }

  const subs = cats.find((c) => c.slug === draft?.category)?.subcategories ?? [];
  const toggleSize = (s: string) =>
    draft && patch({ sizes: draft.sizes.includes(s) ? draft.sizes.filter((x) => x !== s) : [...draft.sizes, s] });

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Products</h1>
          <p>{rows.length} products. Prices are shown to visitors as a range in rupees.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={openNew} disabled={!cats.length}>
          + Add product
        </button>
      </header>
      {!cats.length && !loading ? <p className="adm-note">Add a category first, then you can add products.</p> : null}

      <div className="adm-toolbar">
        <input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul className="adm-list">
          {shown.map((r) => (
            <li key={r.id} className={r.is_active ? "" : "is-off"}>
              <div className="adm-list__img">
                {r.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.images[0]} alt="" />
                ) : null}
              </div>
              <div className="adm-list__main">
                <strong>{r.name}</strong>
                <span>
                  {catName(r.category)} · {formatPriceRange(r.price_min, r.price_max) ?? "No price"}
                  {r.badge ? ` · ${r.badge}` : ""}
                  {!r.is_active ? " · Hidden" : ""}
                </span>
              </div>
              <div className="adm-list__actions">
                <button className="adm-btn adm-btn--ghost" onClick={() => toggleActive(r)}>
                  {r.is_active ? "Hide" : "Show"}
                </button>
                <button className="adm-btn" onClick={() => openEdit(r)}>
                  Edit
                </button>
                <button className="adm-btn adm-btn--danger" onClick={() => remove(r)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
          {!shown.length ? <li className="adm-empty">No products found.</li> : null}
        </ul>
      )}

      {draft ? (
        <Drawer
          title={draft.id ? "Edit product" : "Add product"}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button className="adm-btn adm-btn--ghost" onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save product"}
              </button>
            </>
          }
        >
          <Field label="Product name *">
            <input
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value, ...(draft.slugTouched ? {} : { slug: slugify(e.target.value) }) })}
            />
          </Field>
          <Field label="Web address (slug) *" hint={`Shown in the link: /product/${draft.slug || "..."}`}>
            <input value={draft.slug} onChange={(e) => patch({ slug: slugify(e.target.value), slugTouched: true })} />
          </Field>

          <div className="adm-row">
            <Field label="Category *">
              <select value={draft.category} onChange={(e) => patch({ category: e.target.value, subcategory: "" })}>
                {cats.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sub-category">
              <select value={draft.subcategory} onChange={(e) => patch({ subcategory: e.target.value })}>
                <option value="">None</option>
                {subs.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <fieldset className="adm-group">
            <legend>Price range (₹ INR)</legend>
            <div className="adm-row">
              <Field label="Lowest price">
                <input type="number" min={0} inputMode="numeric" placeholder="200" value={draft.priceMin} onChange={(e) => patch({ priceMin: e.target.value })} />
              </Field>
              <Field label="Highest price">
                <input type="number" min={0} inputMode="numeric" placeholder="400" value={draft.priceMax} onChange={(e) => patch({ priceMax: e.target.value })} />
              </Field>
            </div>
            <p className="adm-field__hint">
              Visitors will see: <strong>{formatPriceRange(draft.priceMin === "" ? null : Number(draft.priceMin), draft.priceMax === "" ? null : Number(draft.priceMax)) ?? "Price on WhatsApp"}</strong>. Leave both empty to show &ldquo;Price on WhatsApp&rdquo;.
            </p>
          </fieldset>

          <ImageListField label="Photos" values={draft.images} onChange={(images) => patch({ images })} folder="products" />

          <fieldset className="adm-group">
            <legend>Colours</legend>
            {draft.colours.map((c, i) => (
              <div className="adm-colour" key={i}>
                <input
                  type="color"
                  aria-label="Colour"
                  value={c.hex}
                  onChange={(e) => patch({ colours: draft.colours.map((x, k) => (k === i ? { ...x, hex: e.target.value } : x)) })}
                />
                <input
                  placeholder="Colour name, e.g. Navy"
                  value={c.name}
                  onChange={(e) => patch({ colours: draft.colours.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })}
                />
                <button type="button" className="adm-iconbtn" aria-label="Remove colour" onClick={() => patch({ colours: draft.colours.filter((_, k) => k !== i) })}>
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => patch({ colours: [...draft.colours, { name: "", hex: "#111111" }] })}>
              + Add colour
            </button>
          </fieldset>

          <fieldset className="adm-group">
            <legend>Sizes</legend>
            <div className="adm-chips">
              {[...SIZE_ORDER, ...draft.sizes.filter((s) => !SIZE_ORDER.includes(s))].map((s) => (
                <button key={s} type="button" aria-pressed={draft.sizes.includes(s)} onClick={() => toggleSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="adm-colour">
              <input placeholder="Other size, e.g. 32" value={customSize} onChange={(e) => setCustomSize(e.target.value)} />
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                onClick={() => {
                  const v = customSize.trim();
                  if (v && !draft.sizes.includes(v)) patch({ sizes: [...draft.sizes, v] });
                  setCustomSize("");
                }}
              >
                Add
              </button>
            </div>
          </fieldset>

          <div className="adm-row">
            <Field label="Badge" hint="New shows in New Arrivals, Bestseller in Bestsellers.">
              <select value={draft.badge} onChange={(e) => patch({ badge: e.target.value })}>
                <option value="">None</option>
                <option>New</option>
                <option>Bestseller</option>
                <option>Limited</option>
              </select>
            </Field>
            <Field label="Display order" hint="Smaller numbers come first.">
              <input type="number" value={draft.sort_order} onChange={(e) => patch({ sort_order: Number(e.target.value) || 0 })} />
            </Field>
          </div>

          <Field label="Description">
            <textarea rows={4} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>

          <div className="adm-switches">
            <Switch checked={draft.featured} onChange={(featured) => patch({ featured })} label="Featured (shown first)" />
            <Switch checked={draft.is_active} onChange={(is_active) => patch({ is_active })} label="Visible on website" />
          </div>
        </Drawer>
      ) : null}
    </>
  );
}
