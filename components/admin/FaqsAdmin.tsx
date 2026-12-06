"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "./context";
import { Drawer, Field, Switch } from "./ui";

type Row = { id: string; question: string; answer: string; is_active: boolean; sort_order: number };
type Draft = { id?: string; question: string; answer: string; is_active: boolean };

export default function FaqsAdmin() {
  const { db, notify, publish } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await db.from("faqs").select("*").order("sort_order").order("created_at");
    if (error) notify(error.message, "error");
    setRows((data as Row[]) ?? []);
  }, [db, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!draft) return;
    if (!draft.question.trim() || !draft.answer.trim()) return notify("Please fill in the question and the answer.", "error");
    setSaving(true);
    const body = { question: draft.question.trim(), answer: draft.answer.trim(), is_active: draft.is_active };
    const { error } = draft.id
      ? await db.from("faqs").update(body).eq("id", draft.id)
      : await db.from("faqs").insert({ ...body, sort_order: rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0 });
    setSaving(false);
    if (error) return notify(error.message, "error");
    notify(draft.id ? "FAQ updated." : "FAQ added.");
    setDraft(null);
    await load();
    void publish();
  }

  async function move(i: number, d: -1 | 1) {
    const a = rows[i];
    const b = rows[i + d];
    if (!a || !b) return;
    // make sure the two have different order numbers before swapping
    const orders = rows.map((r, k) => ({ id: r.id, sort_order: k }));
    const swapped = orders.map((o) => (o.id === a.id ? { ...o, sort_order: i + d } : o.id === b.id ? { ...o, sort_order: i } : o));
    const results = await Promise.all(swapped.map((o) => db.from("faqs").update({ sort_order: o.sort_order }).eq("id", o.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) return notify(failed.error.message, "error");
    await load();
    void publish();
  }

  async function remove(r: Row) {
    if (!window.confirm("Delete this question?")) return;
    const { error } = await db.from("faqs").delete().eq("id", r.id);
    if (error) return notify(error.message, "error");
    notify("FAQ deleted.");
    await load();
    void publish();
  }

  async function toggle(r: Row) {
    const { error } = await db.from("faqs").update({ is_active: !r.is_active }).eq("id", r.id);
    if (error) return notify(error.message, "error");
    await load();
    void publish();
  }

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>FAQs</h1>
          <p>These appear on the FAQ page, in this order.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => setDraft({ question: "", answer: "", is_active: true })}>
          + Add question
        </button>
      </header>

      <ul className="adm-list">
        {rows.map((r, i) => (
          <li key={r.id} className={r.is_active ? "" : "is-off"}>
            <div className="adm-list__order">
              <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
            </div>
            <div className="adm-list__main">
              <strong>{r.question}</strong>
              <span>{r.answer.slice(0, 110)}{r.answer.length > 110 ? "..." : ""}{!r.is_active ? " · Hidden" : ""}</span>
            </div>
            <div className="adm-list__actions">
              <button className="adm-btn adm-btn--ghost" onClick={() => toggle(r)}>
                {r.is_active ? "Hide" : "Show"}
              </button>
              <button className="adm-btn" onClick={() => setDraft({ id: r.id, question: r.question, answer: r.answer, is_active: r.is_active })}>
                Edit
              </button>
              <button className="adm-btn adm-btn--danger" onClick={() => remove(r)}>
                Delete
              </button>
            </div>
          </li>
        ))}
        {!rows.length ? <li className="adm-empty">No questions yet.</li> : null}
      </ul>

      {draft ? (
        <Drawer
          title={draft.id ? "Edit question" : "Add question"}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button className="adm-btn adm-btn--ghost" onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          }
        >
          <Field label="Question *">
            <input value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
          </Field>
          <Field label="Answer *">
            <textarea rows={6} value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} />
          </Field>
          <Switch checked={draft.is_active} onChange={(is_active) => setDraft({ ...draft, is_active })} label="Visible on website" />
        </Drawer>
      ) : null}
    </>
  );
}
