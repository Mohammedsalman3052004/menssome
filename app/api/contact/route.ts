import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Spam trap and "filled in faster than a human" check
  if (clean(body.website, 50) || (typeof body.elapsed === "number" && body.elapsed < 1500)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 20);
  const email = clean(body.email, 160);
  const subject = clean(body.subject, 80);
  const message = clean(body.message, 2000);

  if (!name || !message || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "Please enter your name, a valid phone number and a message." }, { status: 400 });
  }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "The form is not connected yet." }, { status: 503 });
  }

  // Plain client (no caching) with the public key. RLS only allows inserting into this table.
  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const { error } = await db.from("contact_messages").insert({ name, phone, email: email || null, subject, message });
  if (error) return NextResponse.json({ error: "Could not save your message. Please try WhatsApp." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
