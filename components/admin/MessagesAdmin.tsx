"use client";

import { useCallback, useEffect, useState } from "react";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useAdmin } from "./context";

type Row = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

export default function MessagesAdmin() {
  const { db, notify } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) notify(error.message, "error");
    setRows((data as Row[]) ?? []);
  }, [db, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setRead(r: Row, is_read: boolean) {
    const { error } = await db.from("contact_messages").update({ is_read }).eq("id", r.id);
    if (error) return notify(error.message, "error");
    setRows((list) => list.map((x) => (x.id === r.id ? { ...x, is_read } : x)));
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete the message from ${r.name}?`)) return;
    const { error } = await db.from("contact_messages").delete().eq("id", r.id);
    if (error) return notify(error.message, "error");
    setRows((list) => list.filter((x) => x.id !== r.id));
    notify("Message deleted.");
  }

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Messages</h1>
          <p>Messages sent from the Contact page. Tap one to read it and reply on WhatsApp.</p>
        </div>
      </header>
      <ul className="adm-list adm-list--messages">
        {rows.map((r) => {
          const isOpen = open === r.id;
          return (
            <li key={r.id} className={r.is_read ? "" : "is-unread"}>
              <button
                className="adm-list__main adm-list__tap"
                onClick={() => {
                  setOpen(isOpen ? null : r.id);
                  if (!r.is_read) void setRead(r, true);
                }}
              >
                <strong>
                  {r.name} {!r.is_read ? <b className="adm-dot" aria-label="Unread" /> : null}
                </strong>
                <span>
                  {r.subject || "Message"} · {fmt(r.created_at)}
                </span>
                {isOpen ? (
                  <span className="adm-msg">
                    {r.message}
                    <em>
                      {r.phone}
                      {r.email ? ` · ${r.email}` : ""}
                    </em>
                  </span>
                ) : (
                  <span>{r.message.slice(0, 100)}{r.message.length > 100 ? "..." : ""}</span>
                )}
              </button>
              <div className="adm-list__actions">
                <a
                  className="adm-btn adm-btn--primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={buildWhatsAppLink({ number: r.phone, message: `Hi ${r.name}, this is Menssome. Thanks for your message.` })}
                >
                  Reply on WhatsApp
                </a>
                <a className="adm-btn" href={`tel:${r.phone}`}>
                  Call
                </a>
                <button className="adm-btn adm-btn--ghost" onClick={() => setRead(r, !r.is_read)}>
                  {r.is_read ? "Mark unread" : "Mark read"}
                </button>
                <button className="adm-btn adm-btn--danger" onClick={() => remove(r)}>
                  Delete
                </button>
              </div>
            </li>
          );
        })}
        {!rows.length ? <li className="adm-empty">No messages yet.</li> : null}
      </ul>
    </>
  );
}
