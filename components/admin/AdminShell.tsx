"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";
import { AdminContext, type Toast } from "./context";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/popups", label: "Popups" },
  { href: "/admin/faqs", label: "FAQs" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/site-photos", label: "Site photos" },
];

type Phase = "loading" | "login" | "denied" | "ready";

export default function AdminShell({ children }: { children: ReactNode }) {
  const db = useMemo(() => getBrowserClient(), []);
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<Session | null>(null);
  const [toast, setToast] = useState<{ text: string; kind: Toast } | null>(null);
  const [unread, setUnread] = useState(0);

  const notify = useCallback((text: string, kind: Toast = "ok") => {
    setToast({ text, kind });
    window.setTimeout(() => setToast(null), 3800);
  }, []);

  const check = useCallback(
    async (s: Session | null) => {
      setSession(s);
      if (!db || !s) return setPhase("login");
      const { data } = await db.from("admin_users").select("user_id").eq("user_id", s.user.id).maybeSingle();
      if (!data) return setPhase("denied");
      setPhase("ready");
      const { count } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false);
      setUnread(count ?? 0);
    },
    [db],
  );

  useEffect(() => {
    if (!db) return;
    db.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => void check(s));
    return () => sub.subscription.unsubscribe();
  }, [db, check]);

  const publish = useCallback(async () => {
    if (!db) return;
    const { data } = await db.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
  }, [db]);

  if (!db) {
    return (
      <div className="adm-center">
        <div className="adm-card">
          <h1>Supabase is not connected yet</h1>
          <p>
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your environment (see the setup guide), then reload
            this page.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "loading") return <div className="adm-center">Loading...</div>;

  if (phase === "login") return <Login onError={(m) => notify(m, "error")} toast={toast} />;

  if (phase === "denied") {
    return (
      <div className="adm-center">
        <div className="adm-card">
          <h1>No admin access</h1>
          <p>
            You are signed in as <strong>{session?.user.email}</strong>, but this account has not been added as an admin. Run the last block of{" "}
            <code>supabase/schema.sql</code> with this email, then sign in again.
          </p>
          <button className="adm-btn" onClick={() => db.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminContext.Provider value={{ db, email: session?.user.email ?? "", notify, publish }}>
      <div className="adm">
        <aside className="adm-side">
          <Link href="/admin" className="adm-brand">
            MENSSOME <span>Admin</span>
          </Link>
          <nav aria-label="Admin">
            {NAV.map((n) => {
              const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={active ? "is-active" : ""}>
                  {n.label}
                  {n.href === "/admin/messages" && unread > 0 ? <b>{unread}</b> : null}
                </Link>
              );
            })}
          </nav>
          <div className="adm-side__foot">
            <a href="/" target="_blank" rel="noopener noreferrer">
              View website
            </a>
            <button onClick={() => db.auth.signOut()}>Sign out</button>
            <small>{session?.user.email}</small>
          </div>
        </aside>
        <main className="adm-main">{children}</main>
        {toast ? (
          <div className={`adm-toast adm-toast--${toast.kind}`} role="status">
            {toast.text}
          </div>
        ) : null}
      </div>
    </AdminContext.Provider>
  );
}

function Login({ onError, toast }: { onError: (m: string) => void; toast: { text: string; kind: Toast } | null }) {
  const db = getBrowserClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setBusy(true);
    const { error } = await db.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) onError("Wrong email or password.");
  }

  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit}>
        <p className="adm-brand">
          MENSSOME <span>Admin</span>
        </p>
        <h1>Sign in</h1>
        <label className="adm-field">
          <span className="adm-field__label">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="adm-field">
          <span className="adm-field__label">Password</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="adm-btn adm-btn--primary" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
        {toast ? <p className={`adm-note adm-note--${toast.kind}`}>{toast.text}</p> : null}
      </form>
    </div>
  );
}
