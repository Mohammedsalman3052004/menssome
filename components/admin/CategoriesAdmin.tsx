"use client";

import { useCallback, useEffect, useState } from "react";
import { slugify } from "@/lib/format";
import type { Subcategory } from "@/lib/types";
import { useAdmin } from "./context";
import { Drawer, Field, ImageField } from "./ui";

type Row = {
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  image: string | null;
  subcategories: Subcategory[] | null;
  sort_order: number;
};

type Draft = {
  isNew: boolean;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string | null;
  subs: Subcategory[];
  sort_order: number;
};

export default function CategoriesAdmin() {
  const { db, notify, publish } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [c, p] = await Promise.all([db.from("categories").select("*").order("sort_order"), db.from("products").select("category")]);
    setRows((c.data as Row[]) ?? []);
    const map: Record<string, number> = {};
    (p.data ?? []).forEach((r: { category: string }) => (map[r.category] = (map[r.category] ?? 0) + 1));
    setCounts(map);
  }, [db]);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const openNew = () =>
    setDraft({ isNew: true, slug: "", name: "", tagline: "", description: "", image: null, subs: [], sort_order: rows.length });
  const openEdit = (r: Row) =>
    setDraft({
      isNew: false,
      slug: r.slug,
      name: r.name,
      tagline: r.tagline ?? "",
      description: r.description ?? "",
      image: r.image || null,
      subs: r.subcategories ?? [],
      sort_order: r.sort_order,
    });

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) return notify("Please enter the category name.", "error");
    const slug = slugify(draft.slug || draft.name);
    if (!slug) return notify("Please enter a valid name.", "error");
    const subs = draft.subs.filter((s) => s.name.trim()).map((s) => ({ name: s.name.trim(), slug: s.slug || slugify(s.name) }));
    const payload = {
      name: draft.name.trim(),
      tagline: draft.tagline,
      description: draft.description,
      image: draft.image ?? "",
      subcategories: subs,
      sort_order: draft.sort_order,
    };
    setSaving(true);
    const { error } = draft.isNew
      ? await db.from("categories").insert({ slug, ...payload })
      : await db.from("categories").update(payload).eq("slug", draft.slug);
    setSaving(false);
    if (error) return notify(error.code === "23505" ? "A category with that name already exists." : error.message, "error");
    notify(draft.isNew ? "Category added." : "Category updated.");
    setDraft(null);
    await load();
    void publish();
  }

  async function remove(r: Row) {
    if (counts[r.slug]) return notify(`Move or delete the ${counts[r.slug]} product(s) in "${r.name}" first.`, "error");
    if (!window.confirm(`Delete the category "${r.name}"?`)) return;
    const { error } = await db.from("categories").delete().eq("slug", r.slug);
    if (error) return notify(error.message, "error");
    notify("Category deleted.");
    await load();
    void publish();
  }

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Categories</h1>
          <p>Categories and their sub-categories appear in the menu, the shop filters and the home page.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={openNew}>
          + Add category
        </button>
      </header>

      <ul className="adm-list">
        {rows.map((r) => (
          <li key={r.slug}>
            <div className="adm-list__img">
              {r.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image} alt="" />
              ) : null}
            </div>
            <div className="adm-list__main">
              <strong>{r.name}</strong>
              <span>
                {counts[r.slug] ?? 0} products · {(r.subcategories ?? []).map((s) => s.name).join(", ") || "No sub-categories"}
              </span>
            </div>
            <div className="adm-list__actions">
              <button className="adm-btn" onClick={() => openEdit(r)}>
                Edit
              </button>
              <button className="adm-btn adm-btn--danger" onClick={() => remove(r)}>
                Delete
              </button>
            </div>
          </li>
        ))}
        {!rows.length ? <li className="adm-empty">No categories yet.</li> : null}
      </ul>

      {draft ? (
        <Drawer
          title={draft.isNew ? "Add category" : "Edit category"}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button className="adm-btn adm-btn--ghost" onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save category"}
              </button>
            </>
          }
        >
          <Field label="Name *" hint={draft.isNew ? `Web address: /category/${slugify(draft.name) || "..."}` : `Web address: /category/${draft.slug}`}>
            <input value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label="Short tagline">
            <input value={draft.tagline} onChange={(e) => patch({ tagline: e.target.value })} />
          </Field>
          <Field label="Description">
            <textarea rows={3} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>
          <ImageField label="Category image" value={draft.image} onChange={(image) => patch({ image })} folder="categories" hint="Portrait photos (4:5) look best." />

          <fieldset className="adm-group">
            <legend>Sub-categories</legend>
            {draft.subs.map((s, i) => (
              <div className="adm-colour" key={i}>
                <input
                  placeholder="e.g. Football"
                  value={s.name}
                  onChange={(e) => patch({ subs: draft.subs.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })}
                />
                <button type="button" className="adm-iconbtn" aria-label="Remove" onClick={() => patch({ subs: draft.subs.filter((_, k) => k !== i) })}>
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => patch({ subs: [...draft.subs, { name: "", slug: "" }] })}>
              + Add sub-category
            </button>
          </fieldset>

          <Field label="Display order" hint="Smaller numbers come first.">
            <input type="number" value={draft.sort_order} onChange={(e) => patch({ sort_order: Number(e.target.value) || 0 })} />
          </Field>
        </Drawer>
      ) : null}
    </>
  );
}
