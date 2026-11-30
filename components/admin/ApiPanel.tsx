"use client";

import { useState } from "react";
import type { ApiProvider, ApiSettings, Settings } from "@/lib/types";
import { api } from "./api";
import type { Toast } from "./AdminApp";

const PROVIDERS: { key: ApiProvider; label: string; url: string; hint: string }[] = [
  {
    key: "api-football",
    label: "API-Football (api-sports.io)",
    url: "https://v3.football.api-sports.io",
    hint: "سجّل في dashboard.api-football.com واحصل على المفتاح. الخطة المجانية: 100 طلب يومياً (كل تحديث = 3 طلبات).",
  },
  {
    key: "football-data",
    label: "football-data.org",
    url: "https://api.football-data.org/v4",
    hint: "مفتاح مجاني من football-data.org يغطي أهم الدوريات الأوروبية.",
  },
  {
    key: "custom",
    label: "API مخصص (JSON)",
    url: "",
    hint: 'رابط يعيد مصفوفة JSON بالحقول: id, home, away, homeLogo, awayLogo, homeScore, awayScore, status(upcoming|live|finished), kickoff, channel, country, competition. يُرسل المفتاح في Authorization: Bearer و x-api-key.',
  },
];

export default function ApiPanel({
  settings,
  setSettings,
  notify,
  reload,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
  reload: () => void;
}) {
  const [cfg, setCfg] = useState<ApiSettings>(settings.api);
  const [busy, setBusy] = useState<"" | "save" | "test" | "sync">("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [showKey, setShowKey] = useState(false);
  const prov = PROVIDERS.find((p) => p.key === cfg.provider)!;

  const set = <K extends keyof ApiSettings>(k: K, v: ApiSettings[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const save = async (silent = false) => {
    const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { api: cfg });
    setSettings(r.settings);
    if (!silent) notify({ type: "ok", text: "تم حفظ إعدادات API ✓" });
  };

  const run = async (kind: "save" | "test" | "sync") => {
    setBusy(kind);
    setResult(null);
    try {
      if (kind === "save") await save();
      if (kind === "test") setResult(await api("/api/admin/api/test", "POST", cfg));
      if (kind === "sync") {
        await save(true);
        const r = await api<{ ok: boolean; message: string }>("/api/admin/api/sync", "POST");
        setResult(r);
        reload();
      }
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy("");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="card space-y-4">
        <h2 className="text-lg font-extrabold">إعدادات API المباريات</h2>

        <div>
          <label className="label">مزوّد البيانات</label>
          <div className="grid gap-2 sm:grid-cols-3">
            {PROVIDERS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setCfg((c) => ({ ...c, provider: p.key, baseUrl: p.url || c.baseUrl }))}
                className={`rounded-xl border-2 p-3 text-right text-sm font-bold transition ${
                  cfg.provider === p.key ? "border-sky-brand bg-sky-50 text-sky-dark" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-6 text-slate-500">{prov.hint}</p>
        </div>

        <div>
          <label className="label">رابط الـ API (Base URL)</label>
          <input dir="ltr" className="input" value={cfg.baseUrl} onChange={(e) => set("baseUrl", e.target.value)} placeholder="https://" />
        </div>
        <div>
          <label className="label">مفتاح الـ API (API Key)</label>
          <div className="flex gap-2">
            <input
              dir="ltr"
              type={showKey ? "text" : "password"}
              className="input"
              value={cfg.apiKey}
              onChange={(e) => set("apiKey", e.target.value)}
              autoComplete="off"
            />
            <button type="button" className="btn-ghost" onClick={() => setShowKey((s) => !s)}>
              {showKey ? "إخفاء" : "إظهار"}
            </button>
          </div>
        </div>
        <div>
          <label className="label">تصفية البطولات (اختياري — أسماء أو معرفات مفصولة بفواصل)</label>
          <input
            className="input"
            value={cfg.filter}
            onChange={(e) => set("filter", e.target.value)}
            placeholder="مثال: Premier League, La Liga, 307, Saudi"
          />
          <p className="mt-1 text-xs text-slate-500">اتركه فارغاً لجلب كل المباريات (قد تكون بالمئات مع API-Football).</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-3">
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={cfg.autoSync} onChange={(e) => set("autoSync", e.target.checked)} />
            تحديث تلقائي
          </label>
          <label className="flex items-center gap-2 text-sm">
            كل
            <input
              type="number"
              min={1}
              className="input w-20"
              value={cfg.syncIntervalMinutes}
              onChange={(e) => set("syncIntervalMinutes", Number(e.target.value))}
            />
            دقيقة
          </label>
          <span className="text-xs text-slate-500">(يُنفَّذ في الخلفية عند زيارة الصفحة الرئيسية)</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={!!busy} onClick={() => run("save")}>
            {busy === "save" ? "…" : "💾 حفظ الإعدادات"}
          </button>
          <button className="btn bg-amber-500 text-white hover:bg-amber-600" disabled={!!busy} onClick={() => run("test")}>
            {busy === "test" ? "جارِ الاختبار…" : "🔍 اختبار الاتصال"}
          </button>
          <button className="btn bg-emerald-600 text-white hover:bg-emerald-700" disabled={!!busy} onClick={() => run("sync")}>
            {busy === "sync" ? "جارِ التحديث…" : "⟳ تحديث المباريات الآن"}
          </button>
        </div>

        {result && (
          <div
            className={`rounded-xl p-3 text-sm font-bold ${
              result.ok ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            {result.message}
          </div>
        )}
      </div>

      <aside className="card space-y-3 text-sm">
        <h3 className="font-extrabold">حالة المزامنة</h3>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">آخر تحديث</div>
          <div className="font-bold" dir="ltr">
            {settings.api.lastSync ? new Date(settings.api.lastSync).toLocaleString("en-GB") : "—"}
          </div>
          {settings.api.lastSyncMessage && <div className="mt-1 text-xs text-slate-600">{settings.api.lastSyncMessage}</div>}
        </div>
        <ul className="list-disc space-y-1.5 pr-5 text-xs leading-6 text-slate-600">
          <li>المباريات المجلوبة تُدمج مع الموجودة دون حذف السيرفرات أو التغطية التي أضفتها.</li>
          <li>القناة الناقلة تُحفظ إذا عدّلتها يدوياً.</li>
          <li>فعّل «قفل المباراة» داخل محرر المباراة لمنع الـ API من تعديلها.</li>
          <li>يمكنك دائماً إضافة مباراة يدوياً من تبويب «إدارة المباريات».</li>
        </ul>
      </aside>
    </div>
  );
}
