"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "./context";
import { Drawer, Field, ImageField, Switch } from "./ui";

type Row = {
  id: string;
  name: string;
  image_url: string | null;
  image_width: number | null;
  image_height: number | null;
  body_text: string | null;
  button_label: string | null;
  button_url: string | null;
  is_active: boolean;
  sort_order: number;
};

type Draft = {
  id?: string;
  name: string;
  image: string | null;
  width: string;
  height: string;
  text: string;
  buttonLabel: string;
  buttonUrl: string;
  is_active: boolean;
  sort_order: number;
};

const blank = (order: number): Draft => ({
  name: "",
  image: null,
  width: "420",
  height: "",
  text: "",
  buttonLabel: "",
  buttonUrl: "",
  is_active: true,
  sort_order: order,
});

export default function PopupsAdmin() {
  const { db, notify, publish } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await db.from("popups").select("*").order("sort_order");
    if (error) notify(error.message, "error");
    setRows((data as Row[]) ?? []);
  }, [db, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const openEdit = (r: Row) =>
    setDraft({
      id: r.id,
      name: r.name,
      image: r.image_url,
      width: r.image_width?.toString() ?? "",
      height: r.image_height?.toString() ?? "",
      text: r.body_text ?? "",
      buttonLabel: r.button_label ?? "",
      buttonUrl: r.button_url ?? "",
      is_active: r.is_active,
      sort_order: r.sort_order,
    });

  async function save() {
    if (!draft) return;
    if (!draft.image && !draft.text.trim()) return notify("Add an image or some text for the popup.", "error");
    const w = draft.width === "" ? null : Number(draft.width);
    const h = draft.height === "" ? null : Number(draft.height);
    if (w !== null && (Number.isNaN(w) || w < 120 || w > 1600)) return notify("Width must be between 120 and 1600 px.", "error");
    if (h !== null && (Number.isNaN(h) || h < 60 || h > 2000)) return notify("Height must be between 60 and 2000 px.", "error");
    if (draft.buttonLabel.trim() && !draft.buttonUrl.trim()) return notify("Add a link for the button.", "error");

    const payload = {
      name: draft.name.trim() || "Popup",
      image_url: draft.image,
      image_width: w,
      image_height: h,
      body_text: draft.text,
      button_label: draft.buttonLabel.trim() || null,
      button_url: draft.buttonLabel.trim() ? draft.buttonUrl.trim() : null,
      is_active: draft.is_active,
      sort_order: draft.sort_order,
    };
    setSaving(true);
    const { error } = draft.id ? await db.from("popups").update(payload).eq("id", draft.id) : await db.from("popups").insert(payload);
    setSaving(false);
    if (error) return notify(error.message, "error");
    notify(draft.id ? "Popup updated." : "Popup added.");
    setDraft(null);
    await load();
    void publish();
  }

  async function toggle(r: Row) {
    const { error } = await db.from("popups").update({ is_active: !r.is_active }).eq("id", r.id);
    if (error) return notify(error.message, "error");
    await load();
    void publish();
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete the popup "${r.name}"?`)) return;
    const { error } = await db.from("popups").delete().eq("id", r.id);
    if (error) return notify(error.message, "error");
    notify("Popup deleted.");
    await load();
    void publish();
  }

  const previewW = draft?.width ? Math.min(Number(draft.width) || 420, 420) : 420;

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Popups</h1>
          <p>
            Use popups for offers and new arrivals. A popup appears <strong>3 seconds</strong> after a visitor arrives. When it is closed, the next one
            appears after <strong>20 to 25 seconds</strong>. With several popups, they show one after another.
          </p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => setDraft(blank(rows.length))}>
          + Add popup
        </button>
      </header>

      <ul className="adm-list">
        {rows.map((r) => (
          <li key={r.id} className={r.is_active ? "" : "is-off"}>
            <div className="adm-list__img">
              {r.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image_url} alt="" />
              ) : null}
            </div>
            <div className="adm-list__main">
              <strong>{r.name}</strong>
              <span>
                {r.is_active ? "Live" : "Off"} · Order {r.sort_order}
                {r.body_text ? ` · ${r.body_text.slice(0, 60)}${r.body_text.length > 60 ? "..." : ""}` : ""}
              </span>
            </div>
            <div className="adm-list__actions">
              <button className="adm-btn adm-btn--ghost" onClick={() => toggle(r)}>
                {r.is_active ? "Turn off" : "Turn on"}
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
        {!rows.length ? <li className="adm-empty">No popups yet. Add your first offer.</li> : null}
      </ul>

      {draft ? (
        <Drawer
          title={draft.id ? "Edit popup" : "Add popup"}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button className="adm-btn adm-btn--ghost" onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save popup"}
              </button>
            </>
          }
        >
          <Field label="Popup name (only you see this)">
            <input placeholder="e.g. Diwali offer" value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <ImageField label="Image" value={draft.image} onChange={(image) => patch({ image })} folder="popups" />
          <div className="adm-row">
            <Field label="Image width (px)" hint="120 to 1600. On small phones it shrinks to fit.">
              <input type="number" value={draft.width} onChange={(e) => patch({ width: e.target.value })} />
            </Field>
            <Field label="Image height (px)" hint="Leave empty to keep the picture's own shape.">
              <input type="number" value={draft.height} onChange={(e) => patch({ height: e.target.value })} />
            </Field>
          </div>
          <Field label="Text (shown under the image)">
            <textarea rows={4} value={draft.text} onChange={(e) => patch({ text: e.target.value })} placeholder={"Flat 20% off on all jerseys.\nThis week only."} />
          </Field>
          <div className="adm-row">
            <Field label="Button text (optional)">
              <input placeholder="Shop now" value={draft.buttonLabel} onChange={(e) => patch({ buttonLabel: e.target.value })} />
            </Field>
            <Field label="Button link" hint="/shop, /category/jerseys or a full https:// link">
              <input placeholder="/shop" value={draft.buttonUrl} onChange={(e) => patch({ buttonUrl: e.target.value })} />
            </Field>
          </div>
          <div className="adm-row">
            <Field label="Order" hint="Popups show from the smallest number up.">
              <input type="number" value={draft.sort_order} onChange={(e) => patch({ sort_order: Number(e.target.value) || 0 })} />
            </Field>
            <div className="adm-switches">
              <Switch checked={draft.is_active} onChange={(is_active) => patch({ is_active })} label="Live on website" />
            </div>
          </div>

          <div className="adm-field">
            <span className="adm-field__label">Preview</span>
            <div className="adm-preview">
              <div className="popup__card adm-preview__card" style={{ width: `min(${previewW}px, 100%)` }}>
                {draft.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="popup__img" src={draft.image} alt="" style={{ width: "100%", height: draft.height ? `${Math.min(Number(draft.height), 520)}px` : "auto" }} />
                ) : null}
                {draft.text || draft.buttonLabel ? (
                  <div className="popup__body">
                    {draft.text ? <p className="popup__text">{draft.text}</p> : null}
                    {draft.buttonLabel ? <span className="btn btn--primary btn--small">{draft.buttonLabel}</span> : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </Drawer>
      ) : null}
    </>
  );
}
