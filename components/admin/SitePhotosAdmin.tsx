"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SITE_IMAGES } from "@/lib/siteImages";
import type { SiteImageKey } from "@/lib/types";
import { useAdmin } from "./context";
import { ImageField } from "./ui";

const SLOTS: { key: SiteImageKey; label: string; hint: string }[] = [
  { key: "hero", label: "Home page main banner", hint: "Wide photo, 2000 x 1250 px. Dark on the left works best because the headline sits there." },
  { key: "brand_band", label: "Home page parallax band", hint: "Wide photo, 2000 x 1000 px." },
  { key: "team_orders", label: "Team orders photo", hint: "Portrait photo, 4:5 (for example 1200 x 1500 px)." },
];

export default function SitePhotosAdmin() {
  const { db, notify, publish } = useAdmin();
  const [urls, setUrls] = useState<Partial<Record<SiteImageKey, string>>>({});

  const load = useCallback(async () => {
    const { data } = await db.from("site_images").select("key,url");
    const map: Partial<Record<SiteImageKey, string>> = {};
    (data ?? []).forEach((r: { key: SiteImageKey; url: string }) => (map[r.key] = r.url));
    setUrls(map);
  }, [db]);

  useEffect(() => {
    void load();
  }, [load]);

  async function change(key: SiteImageKey, url: string | null) {
    const { error } = url
      ? await db.from("site_images").upsert({ key, url, updated_at: new Date().toISOString() })
      : await db.from("site_images").delete().eq("key", key);
    if (error) return notify(error.message, "error");
    setUrls((u) => ({ ...u, [key]: url ?? undefined }));
    notify(url ? "Photo updated." : "Back to the default photo.");
    void publish();
  }

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Site photos</h1>
          <p>Change the big photos on the website. Removing a photo goes back to the default one.</p>
        </div>
      </header>
      <div className="adm-grid">
        {SLOTS.map((s) => (
          <div key={s.key} className="adm-card">
            <ImageField label={s.label} hint={s.hint} value={urls[s.key] ?? DEFAULT_SITE_IMAGES[s.key]} folder="site" onChange={(u) => change(s.key, u)} />
            <p className="adm-field__hint">{urls[s.key] ? "Custom photo" : "Using the default photo"}</p>
          </div>
        ))}
      </div>
    </>
  );
}
