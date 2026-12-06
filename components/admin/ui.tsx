"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { uploadImage } from "@/lib/upload";
import { useAdmin } from "./context";

export function Drawer({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="adm-drawer" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="adm-drawer__scrim" aria-label="Close" onClick={onClose} />
      <div className="adm-drawer__panel">
        <header className="adm-drawer__head">
          <h2>{title}</h2>
          <button type="button" className="adm-iconbtn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="adm-drawer__body">{children}</div>
        <footer className="adm-drawer__foot">{footer}</footer>
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span className="adm-field__label">{label}</span>
      {children}
      {hint ? <span className="adm-field__hint">{hint}</span> : null}
    </label>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className={`adm-switch ${checked ? "is-on" : ""}`} onClick={() => onChange(!checked)}>
      <span className="adm-switch__knob" />
      <span>{label}</span>
    </button>
  );
}

/** One image: upload, preview, remove. */
export function ImageField({
  label,
  value,
  onChange,
  folder,
  hint,
}: {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
  folder: string;
  hint?: string;
}) {
  const { db, notify } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(db, file, folder));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-image">
        <div className="adm-image__preview">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" />
          ) : (
            <span>No image</span>
          )}
        </div>
        <div className="adm-image__actions">
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <button type="button" className="adm-btn" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Uploading..." : value ? "Change image" : "Upload image"}
          </button>
          {value ? (
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onChange(null)}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <span className="adm-field__hint">{hint}</span> : null}
    </div>
  );
}

/** Several images: upload many, reorder, remove. First image is the main photo. */
export function ImageListField({
  label,
  values,
  onChange,
  folder,
}: {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
  folder: string;
}) {
  const { db, notify } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const added: string[] = [];
    try {
      for (const f of Array.from(files)) added.push(await uploadImage(db, f, folder));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Upload failed", "error");
    }
    if (added.length) onChange([...values, ...added]);
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  const move = (i: number, d: number) => {
    const next = [...values];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <ul className="adm-thumbs">
        {values.map((url, i) => (
          <li key={url + i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" />
            {i === 0 ? <em>Main</em> : null}
            <div>
              <button type="button" aria-label="Move left" onClick={() => move(i, -1)} disabled={i === 0}>
                ‹
              </button>
              <button type="button" aria-label="Move right" onClick={() => move(i, 1)} disabled={i === values.length - 1}>
                ›
              </button>
              <button type="button" aria-label="Remove" onClick={() => onChange(values.filter((_, k) => k !== i))}>
                ×
              </button>
            </div>
          </li>
        ))}
        <li className="adm-thumbs__add">
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Uploading..." : "+ Add photos"}
          </button>
        </li>
      </ul>
      <span className="adm-field__hint">The first photo is the main one. The second shows when someone hovers over the product.</span>
    </div>
  );
}
