"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { PlayerTheme, Settings } from "@/lib/types";
import { DEFAULT_PLAYER_THEME, PLAYER_THEME_FIELDS, PLAYER_THEME_PRESETS, playerThemeVars } from "@/lib/playerTheme";
import { normalizeHex } from "@/lib/branding";
import { api } from "./api";
import type { Toast } from "./AdminApp";

const GROUPS = [...new Set(PLAYER_THEME_FIELDS.map((f) => f.group))];

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  // مزامنة النص عند تغيير اللون من المنتقي أو القوالب (دون مقاطعة الكتابة الجارية)
  useEffect(() => {
    setText((t) => (normalizeHex(t) === value ? t : value));
  }, [value]);
  return (
    <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-2 ring-1 ring-slate-200">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0" aria-label={label} />
      <span className="min-w-0 flex-1 text-xs font-bold text-slate-700">{label}</span>
      <input
        dir="ltr"
        className="input w-24 px-2 py-1 font-mono text-xs"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const hex = normalizeHex(e.target.value);
          if (hex) onChange(hex);
        }}
        onBlur={() => setText(value)}
      />
    </label>
  );
}

/** معاينة مطابقة لقسم البث في صفحة المباراة */
function Preview({ theme }: { theme: PlayerTheme }) {
  return (
    <section
      style={playerThemeVars(theme) as CSSProperties}
      className="rounded-2xl bg-[color:var(--pl-bg)] p-4 ring-1 ring-[color:var(--pl-border)] [box-shadow:0_6px_20px_-6px_var(--pl-shadow)]"
    >
      <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-[color:var(--pl-title)]">
        <span className="h-5 w-1.5 rounded-full bg-[color:var(--pl-accent)]" />
        البث المباشر
      </h3>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--pl-active-bg)] px-3 py-2 text-sm font-bold text-[color:var(--pl-active-text)] [box-shadow:0_4px_12px_var(--pl-active-shadow)]">
          ▶ سيرفر 1
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--pl-btn-bg)] px-3 py-2 text-sm font-bold text-[color:var(--pl-btn-text)]">▶ سيرفر 2</span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--pl-btn-bg)] px-3 py-2 text-sm font-bold text-[color:var(--pl-btn-text)]">▶ سيرفر 3</span>
        <span className="mr-auto inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--pl-ctrl-bg)] px-3 py-2 text-sm font-bold text-[color:var(--pl-ctrl-text)]">⟳ إعادة تحميل</span>
      </div>
      <div className="grid aspect-video place-items-center rounded-xl bg-black text-sm text-white/60">مشغّل الفيديو</div>
      <p className="mt-2 text-center text-[11px] text-[color:var(--pl-text)]">إذا لم يعمل البث جرّب سيرفراً آخر أو اضغط «إعادة تحميل».</p>
    </section>
  );
}

export default function PlayerThemePanel({
  settings,
  setSettings,
  notify,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
}) {
  const [theme, setTheme] = useState<PlayerTheme>(settings.playerTheme);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(theme) !== JSON.stringify(settings.playerTheme);

  const set = (k: keyof PlayerTheme, v: string) => setTheme((t) => ({ ...t, [k]: v }));

  const save = async () => {
    setBusy(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { playerTheme: theme });
      setSettings(r.settings);
      setTheme(r.settings.playerTheme);
      notify({ type: "ok", text: "تم حفظ ألوان البث المباشر ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  const fromBrand = () =>
    setTheme((t) => ({
      ...t,
      accentColor: settings.branding.primaryColor,
      activeBg: settings.branding.primaryColor,
      activeText: "#ffffff",
    }));

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">ألوان قسم البث المباشر</h2>
          <button className="btn-primary" disabled={busy || !dirty} onClick={save}>
            {busy ? "جارِ الحفظ…" : "💾 حفظ الألوان"}
          </button>
        </div>

        <div>
          <label className="label">قوالب جاهزة</label>
          <div className="flex flex-wrap gap-2">
            {PLAYER_THEME_PRESETS.map((p) => (
              <button key={p.name} type="button" className="btn-ghost gap-2 text-xs" onClick={() => setTheme({ ...p.theme })}>
                <span className="flex">
                  <span className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: p.theme.sectionBg }} />
                  <span className="-mr-1.5 h-4 w-4 rounded-full ring-2 ring-white" style={{ background: p.theme.activeBg }} />
                  <span className="-mr-1.5 h-4 w-4 rounded-full ring-2 ring-white" style={{ background: p.theme.buttonBg }} />
                </span>
                {p.name}
              </button>
            ))}
            <button type="button" className="btn-ghost text-xs" onClick={fromBrand} title="استخدام اللون الأساسي من «الهوية والألوان»">
              🎨 من ألوان الهوية
            </button>
          </div>
        </div>

        {GROUPS.map((g) => (
          <fieldset key={g}>
            <legend className="label">{g}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {PLAYER_THEME_FIELDS.filter((f) => f.group === g).map((f) => (
                <ColorField key={f.key} label={f.label} value={theme[f.key]} onChange={(v) => set(f.key, v)} />
              ))}
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost text-xs" onClick={() => setTheme({ ...DEFAULT_PLAYER_THEME })}>
            ↺ استعادة الافتراضي
          </button>
          {dirty && (
            <button type="button" className="btn-ghost text-xs" onClick={() => setTheme(settings.playerTheme)}>
              تراجع عن التغييرات غير المحفوظة
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-2 lg:sticky lg:top-28 lg:self-start">
        <p className="text-sm font-bold text-slate-600">معاينة مباشرة {dirty && <span className="text-amber-600">(غير محفوظة)</span>}</p>
        <Preview theme={theme} />
        <p className="text-xs leading-6 text-slate-500">تُطبَّق الألوان على قسم «البث المباشر» وأزرار السيرفرات في كل صفحات المباريات فور الحفظ.</p>
      </aside>
    </div>
  );
}
