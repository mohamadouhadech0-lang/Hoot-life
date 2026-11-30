"use client";

import { useState, type ReactNode } from "react";
import type { Match, Settings } from "@/lib/types";
import type { ColorMode, HeroStyle, UiSettings, UiTemplate } from "@/lib/ui";
import { DEFAULT_UI } from "@/lib/ui";
import { api } from "./api";
import type { Toast } from "./AdminApp";

/** معاينة مصغّرة توضيحية لكل قالب */
function TemplateMock({ template }: { template: UiTemplate }) {
  const pro = template === "pro";
  return (
    <div className="space-y-1.5 rounded-lg bg-slate-100 p-2" aria-hidden>
      <div className="h-2 rounded bg-white" />
      <div className="grid grid-cols-3 gap-1">
        <div className="h-3 rounded bg-coral" />
        <div className="h-3 rounded bg-sky-brand" />
        <div className="h-3 rounded bg-violet-brand" />
      </div>
      {pro && (
        <div className="flex justify-center gap-1">
          <div className="h-2 w-8 rounded-full bg-white" />
          <div className="h-2 w-8 rounded-full bg-red-500" />
        </div>
      )}
      {[0, 1].map((i) => (
        <div key={i} className="overflow-hidden rounded bg-white">
          {pro ? (
            <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50 px-1 py-1">
              <span className="h-2.5 w-0.5 rounded bg-sky-brand" />
              <span className="h-1.5 w-10 rounded bg-slate-300" />
            </div>
          ) : (
            <div className="h-3 bg-gradient-to-l from-sky-brand to-violet-brand" />
          )}
          <div className={`flex items-center justify-between px-1.5 py-1 ${pro && i === 0 ? "border-r-2 border-red-500 bg-red-50" : ""}`}>
            <span className="h-1.5 w-8 rounded bg-slate-300" />
            <span className={`h-2 w-5 rounded ${pro && i === 0 ? "bg-red-400" : "bg-slate-400"}`} />
            <span className="h-1.5 w-8 rounded bg-slate-300" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-xl border-2 p-3 text-right text-sm transition ${on ? "border-sky-brand bg-sky-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
    >
      {children}
    </button>
  );
}

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-3 rounded-xl bg-slate-50 p-3 ${disabled ? "opacity-50" : ""}`}>
      <input type="checkbox" className="mt-1" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-sm font-bold">{label}</span>
        <span className="block text-xs leading-6 text-slate-500">{hint}</span>
      </span>
    </label>
  );
}

const TEMPLATES: { key: UiTemplate; name: string; features: string[] }[] = [
  {
    key: "pro",
    name: "احترافي (موصى به)",
    features: [
      "الرئيسية: رؤوس دوريات نظيفة، تمييز المباريات المباشرة، شريط ملخص اليوم",
      "قبل المباراة: عد تنازلي كبير وبطاقة انتظار أنيقة للبث",
      "أثناء المباراة: المشغّل في الصدارة ثم الأخبار مباشرة",
      "بعد المباراة: إبراز النتيجة النهائية والفائز، ملخص المباراة، بلا مشغّل",
    ],
  },
  {
    key: "classic",
    name: "كلاسيكي",
    features: ["المظهر السابق للموقع: رؤوس دوريات متدرجة", "ترتيب ثابت لصفحة المباراة في كل الحالات"],
  },
];

const MODES: { key: ColorMode; icon: string; name: string; hint: string }[] = [
  { key: "light", icon: "☀️", name: "فاتح", hint: "دائماً" },
  { key: "dark", icon: "🌙", name: "داكن", hint: "دائماً" },
  { key: "auto", icon: "🖥️", name: "تلقائي", hint: "حسب جهاز الزائر" },
];

const HEROES: { key: HeroStyle; name: string; hint: string; bg: string }[] = [
  { key: "teams", name: "ألوان الفريقين", hint: "مزيج تلقائي من ألوان الناديين", bg: "linear-gradient(255deg,#005999,#d71920)" },
  { key: "brand", name: "ألوان الهوية", hint: "من «الهوية والألوان»", bg: "linear-gradient(255deg,rgb(var(--c-primary)),rgb(var(--c-accent)))" },
];

export default function UiPanel({
  settings,
  setSettings,
  matches,
  notify,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  matches: Match[];
  notify: (t: Toast) => void;
}) {
  const [ui, setUi] = useState<UiSettings>(settings.ui);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(ui) !== JSON.stringify(settings.ui);
  const set = <K extends keyof UiSettings>(k: K, v: UiSettings[K]) => setUi((u) => ({ ...u, [k]: v }));

  const save = async () => {
    setBusy(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { ui });
      setSettings(r.settings);
      setUi(r.settings.ui);
      notify({ type: "ok", text: "تم تطبيق إعدادات القوالب ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  const sample = (s: Match["status"]) => matches.find((m) => m.status === s);
  const previews = [
    { href: "/", label: "الصفحة الرئيسية" },
    ...([
      ["upcoming", "مباراة قبل الانطلاق"],
      ["live", "مباراة مباشرة"],
      ["finished", "مباراة منتهية"],
    ] as const)
      .map(([s, label]) => ({ href: sample(s) ? `/match/${sample(s)!.id}` : "", label }))
      .filter((p) => p.href),
  ];

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">قوالب الواجهة</h2>
          <p className="mt-1 text-xs text-slate-500">تغيير القالب لا يمس المباريات أو الأخبار أو أي إعداد آخر — يمكنك التبديل في أي وقت.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost text-xs" onClick={() => setUi({ ...DEFAULT_UI })}>
            ↺ الافتراضي
          </button>
          <button className="btn-primary" disabled={busy || !dirty} onClick={save}>
            {busy ? "جارِ الحفظ…" : "💾 حفظ وتطبيق"}
          </button>
        </div>
      </div>

      <div className="card space-y-3">
        <h3 className="font-extrabold">القالب</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {TEMPLATES.map((t) => (
            <Choice key={t.key} on={ui.template === t.key} onClick={() => set("template", t.key)}>
              <div className="grid grid-cols-[96px_1fr] gap-3">
                <TemplateMock template={t.key} />
                <div>
                  <p className="font-extrabold">{t.name}</p>
                  <ul className="mt-1 list-disc space-y-0.5 pr-4 text-xs leading-5 text-slate-600">
                    {t.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Choice>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-3">
          <h3 className="font-extrabold">وضع الألوان للموقع</h3>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <Choice key={m.key} on={ui.colorMode === m.key} onClick={() => set("colorMode", m.key)}>
                <span className="block text-xl">{m.icon}</span>
                <span className="block font-bold">{m.name}</span>
                <span className="block text-[11px] text-slate-500">{m.hint}</span>
              </Choice>
            ))}
          </div>
          <p className="text-xs leading-6 text-slate-500">لوحة التحكم تبقى بالوضع الفاتح دائماً. في الوضع الداكن تُستخدم ألوان بث داكنة تلقائياً ما لم تخصّصها من تبويب «ألوان البث المباشر».</p>
        </div>

        <div className="card space-y-3">
          <h3 className="font-extrabold">خلفية بطاقة المباراة</h3>
          <div className="grid grid-cols-2 gap-2">
            {HEROES.map((h) => (
              <Choice key={h.key} on={ui.heroStyle === h.key} onClick={() => set("heroStyle", h.key)}>
                <span className="mb-2 block h-8 rounded-lg" style={{ backgroundImage: h.bg }} />
                <span className="block font-bold">{h.name}</span>
                <span className="block text-[11px] text-slate-500">{h.hint}</span>
              </Choice>
            ))}
          </div>
        </div>
      </div>

      <div className="card space-y-2">
        <h3 className="font-extrabold">خيارات إضافية</h3>
        <div className="grid gap-2 md:grid-cols-2">
          <Toggle
            checked={ui.showCountdown}
            onChange={(v) => set("showCountdown", v)}
            label="العد التنازلي قبل المباراة"
            hint="أيام / ساعات / دقائق / ثوانٍ حتى الانطلاق في بطاقة المباراة."
          />
          <Toggle
            checked={ui.homeSummary}
            onChange={(v) => set("homeSummary", v)}
            label="شريط ملخص اليوم في الرئيسية"
            hint="عدد المباريات والمباشر الآن وما لم يبدأ وما انتهى (القالب الاحترافي)."
            disabled={ui.template !== "pro"}
          />
        </div>
      </div>

      <div className="card space-y-2">
        <h3 className="font-extrabold">معاينة على الموقع</h3>
        <p className="text-xs text-slate-500">احفظ أولاً ثم افتح الصفحات للتحقق من كل حالة.</p>
        <div className="flex flex-wrap gap-2">
          {previews.map((p) => (
            <a key={p.label} href={p.href} target="_blank" rel="noreferrer" className="btn-ghost text-xs">
              {p.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
