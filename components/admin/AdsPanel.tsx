"use client";

import { useState } from "react";
import type { AdPosition, AdSlot, Settings } from "@/lib/types";
import { AD_POSITION_LABELS } from "@/lib/types";
import { api } from "./api";
import type { Toast } from "./AdminApp";

const NETWORK_HINT = "Adsterra • Monetag • PropellerAds • HilltopAds • PopAds";

export default function AdsPanel({
  settings,
  setSettings,
  notify,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
}) {
  const [ads, setAds] = useState<AdSlot[]>(settings.ads);
  const [busy, setBusy] = useState(false);

  const set = (i: number, patch: Partial<AdSlot>) => setAds((a) => a.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const save = async () => {
    setBusy(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { ads });
      setSettings(r.settings);
      setAds(r.settings.ads);
      notify({ type: "ok", text: "تم حفظ الإعلانات ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-extrabold">إدارة المساحات الإعلانية (5 مساحات)</h2>
          <p className="mt-1 text-xs text-slate-500">
            الصق كود الإعلان كما تعطيك إياه الشبكة (HTML / JavaScript / Banner / Popunder / Native) — متوافق مع: {NETWORK_HINT}. السكربتات
            تُنفَّذ تلقائياً.
          </p>
        </div>
        <button className="btn-primary shrink-0" disabled={busy} onClick={save}>
          {busy ? "جارِ الحفظ…" : "💾 حفظ كل الإعلانات"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {ads.map((ad, i) => (
          <div key={ad.id} className={`card space-y-3 ${ad.enabled ? "ring-2 ring-emerald-300" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-sm font-black text-white">{i + 1}</span>
                <input className="input max-w-[14rem] font-bold" value={ad.name} onChange={(e) => set(i, { name: e.target.value })} />
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={ad.enabled}
                onClick={() => set(i, { enabled: !ad.enabled })}
                className={`relative h-7 w-14 shrink-0 rounded-full transition ${ad.enabled ? "bg-emerald-500" : "bg-slate-300"}`}
                title={ad.enabled ? "مفعّل" : "متوقف"}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${ad.enabled ? "right-8" : "right-1"}`}
                />
              </button>
            </div>
            <div>
              <label className="label">مكان الظهور</label>
              <select className="input" value={ad.position} onChange={(e) => set(i, { position: e.target.value as AdPosition })}>
                {Object.entries(AD_POSITION_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">كود الإعلان</label>
              <textarea
                dir="ltr"
                rows={7}
                className="input font-mono text-xs"
                placeholder={'<script type="text/javascript" src="//example-ad-network.com/xxxx/invoke.js"></script>\n<div id="container-xxxx"></div>'}
                value={ad.code}
                onChange={(e) => set(i, { code: e.target.value })}
              />
            </div>
            <div className="text-xs font-bold">
              {ad.enabled ? (
                ad.code.trim() ? (
                  <span className="text-emerald-600">● يعمل — {AD_POSITION_LABELS[ad.position]}</span>
                ) : (
                  <span className="text-amber-600">● مفعّل لكن الكود فارغ</span>
                )
              ) : (
                <span className="text-slate-400">● متوقف</span>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-slate-500">
        ملاحظة: إعلانات «بين المباريات» تظهر بعد كل 3 بطاقات. أكواد Popunder/Social bar يكفي وضعها في أي مكان (مثلاً «أسفل الصفحة»).
      </p>
    </div>
  );
}
