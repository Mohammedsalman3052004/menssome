"use client";

import { useState, type FormEvent } from "react";
import { messages } from "@/config/site";
import { whatsAppFor } from "@/lib/whatsapp";
import { WhatsAppButton } from "./Button";

const TOPICS = ["General Enquiry", "Jerseys & Sports Wear", "T-Shirts & Shirts", "Team / Bulk Orders", "Store & Branches"];

type Status = { type: "ok" | "err"; text: string } | null;

export default function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [openedAt] = useState(() => Date.now());

  const fallback = whatsAppFor(`Hi Menssome, I'm ${name || "a customer"}. ${topic}: ${message || messages.contact}`);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject: topic, message, website: trap, elapsed: Date.now() - openedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) setStatus({ type: "err", text: data.error || "Something went wrong. Please try again." });
      else setSent(true);
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again or reach us on WhatsApp." });
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="cform__done" role="status">
        <p className="cform__status is-ok">Message sent! Our team will get back to you soon.</p>
        <p className="muted">For a faster reply, message us on WhatsApp.</p>
        <WhatsAppButton href={whatsAppFor(messages.contact)}>Chat on WhatsApp</WhatsAppButton>
      </div>
    );
  }

  return (
    <form className="cform" onSubmit={onSubmit}>
      <div className="cform__row">
        <label className="cform__field">
          <span>Your name *</span>
          <input type="text" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Karthik" />
        </label>
        <label className="cform__field">
          <span>Phone / WhatsApp *</span>
          <input type="tel" required inputMode="tel" maxLength={20} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 98765 43210" />
        </label>
      </div>

      <div className="cform__row">
        <label className="cform__field">
          <span>Email (optional)</span>
          <input type="email" maxLength={160} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label className="cform__field">
          <span>Topic</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="cform__field">
        <span>Message *</span>
        <textarea
          rows={4}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you're looking for (size, quantity, branch, etc.)"
        />
      </label>

      {/* Spam trap: real visitors never see or fill this */}
      <label className="cform__trap" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </label>

      {status ? (
        <p className={`cform__status ${status.type === "ok" ? "is-ok" : "is-err"}`} role="alert">
          {status.text}{" "}
          {status.type === "err" ? (
            <a href={fallback} target="_blank" rel="noopener noreferrer" className="text-link">
              Send it on WhatsApp instead
            </a>
          ) : null}
        </p>
      ) : null}

      <div className="cform__actions">
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <span>{submitting ? "Sending..." : "Send message"}</span>
        </button>
      </div>
    </form>
  );
}
