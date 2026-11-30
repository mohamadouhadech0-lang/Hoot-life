"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import type { Branding, Settings } from "@/lib/types";
import {
  COLOR_PRESETS,
  DEFAULT_BRANDING,
  LOGO_MAX_LENGTH,
  LOGO_SIZE_MAX,
  LOGO_SIZE_MIN,
  LOGO_SIZE_PRESETS,
  LOGO_WIDTH_MAX,
  LOGO_WIDTH_MIN,
  clampLogoSize,
  clampLogoWidth,
  isValidLogo,
  normalizeHex,
  themeCss,
  themeVars,
} from "@/lib/branding";
import { api } from "./api";
import type { Toast } from "./AdminApp";
import SiteLogo from "../SiteLogo";

const MAX_SIDE = 256; // uploaded logos are resized so the database row stays small
const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";

function readAsDataURL(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("تعذّرت قراءة الملف"));
    r.readAsDataURL(file);
  });
}

/** Resize raster images to at most MAX_SIDE px (keeps transparency). SVGs are kept as-is. */
async function fileToLogo(file: File): Promise<string> {
  if (!ACCEPT.split(",").includes(file.type)) throw new Error("صيغة غير مدعومة — استخدم PNG أو JPG أو WEBP أو GIF أو SVG");
  if (file.type === "image/svg+xml") {
    const url = await readAsDataURL(file);
    if (url.length > LOGO_MAX_LENGTH) throw new Error("ملف SVG كبير جداً");
    return url;
  }
  const src = await readAsDataURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("الملف ليس صورة صالحة"));
    i.src = src;
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
  let out = canvas.toDataURL("image/png");
  if (out.length > LOGO_MAX_LENGTH / 2) out = canvas.toDataURL("image/webp", 0.9);
  if (out.length > LOGO_MAX_LENGTH) throw new Error("الصورة كبيرة جداً حتى بعد التصغير");
  return out;
}

function LogoWidthField({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <div className="space-y-2">
      <label htmlFor="logo-width" className="label mb-0">
        ↔️ عرض الشعار في الهيدر (الحد الأقصى)
      </label>
      <div className="flex items-center gap-3">
        <input
          id="logo-width"
          type="range"
          dir="ltr"
          min={LOGO_WIDTH_MIN}
          max={LOGO_WIDTH_MAX}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 flex-1 cursor-pointer accent-sky-brand"
        />
        <div className="flex shrink-0 items-center gap-1" dir="ltr">
          <input
            type="number"
            aria-label="عرض الشعار بالبكسل"
            min={LOGO_WIDTH_MIN}
            max={LOGO_WIDTH_MAX}
            className="input w-20 text-center"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== "" && n >= LOGO_WIDTH_MIN && n <= LOGO_WIDTH_MAX) onChange(Math.round(n));
            }}
            onBlur={() => {
              const n = clampLogoWidth(text);
              if (n !== null) onChange(n);
              setText(String(n ?? value));
            }}
          />
          <span className="text-xs text-slate-500">px</span>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        من {LOGO_WIDTH_MIN} إلى {LOGO_WIDTH_MAX}px. يُعرض الشعار داخل هذا العرض والارتفاع مع الحفاظ على نسبته (object-contain)، وعلى الجوال لا يتجاوز 55% من عرض الشاشة.
      </p>
    </div>
  );
}

function LogoSizeField({
  logo,
  siteName,
  value,
  width,
  onChange,
  onWidthChange,
}: {
  logo: string;
  siteName: string;
  value: number;
  width: number;
  onChange: (v: number) => void;
  onWidthChange: (v: number) => void;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const preset = LOGO_SIZE_PRESETS.find((p) => p.size === value);
  return (
    <div className="space-y-3 border-t border-slate-100 pt-4">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="logo-size" className="label mb-0">
          📏 حجم الشعار في الهيدر
        </label>
        <span className="rounded-full bg-sky-brand/10 px-2.5 py-0.5 text-xs font-bold text-sky-dark">{preset ? preset.name : "مخصص"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {LOGO_SIZE_PRESETS.map((p) => (
          <button
            key={p.size}
            type="button"
            onClick={() => onChange(p.size)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ring-1 transition ${
              p.size === value ? "bg-sky-brand text-white ring-sky-brand" : "bg-white text-slate-600 ring-slate-200 hover:ring-slate-400"
            }`}
          >
            {p.name} <span className="opacity-70">({p.size}px)</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <input
          id="logo-size"
          type="range"
          min={LOGO_SIZE_MIN}
          max={LOGO_SIZE_MAX}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 flex-1 cursor-pointer accent-sky-brand"
          dir="ltr"
        />
        <div className="flex shrink-0 items-center gap-1" dir="ltr">
          <input
            type="number"
            aria-label="حجم الشعار بالبكسل"
            min={LOGO_SIZE_MIN}
            max={LOGO_SIZE_MAX}
            className="input w-20 text-center"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== "" && n >= LOGO_SIZE_MIN && n <= LOGO_SIZE_MAX) onChange(Math.round(n));
            }}
            onBlur={() => {
              const n = clampLogoSize(text);
              if (n !== null) onChange(n);
              setText(String(n ?? value));
            }}
          />
          <span className="text-xs text-slate-500">px</span>
        </div>
      </div>
      <LogoWidthField value={width} onChange={onWidthChange} />
      <div>
        <div className="mb-1 text-xs text-slate-500">معاينة الهيدر</div>
        <div className="flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <SiteLogo
            logo={logo}
            alt={siteName}
            size="max-w-full"
            style={
              logo
                ? { height: value, width: width, objectPosition: "right center" }
                : { height: value, width: value, fontSize: value * 0.5 }
            }
          />
          <span className="shrink-0 rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-400">المنطقة الزمنية ▾</span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          من {LOGO_SIZE_MIN} إلى {LOGO_SIZE_MAX}px. ارتفاع الهيدر ثابت، لذلك لا يتجاوز الشعار 64px (و52px على الجوال).
        </p>
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
        />
        <input
          dir="ltr"
          className="input font-mono"
          value={text}
          maxLength={7}
          onChange={(e) => {
            setText(e.target.value);
            const hex = normalizeHex(e.target.value);
            if (hex) onChange(hex);
          }}
          onBlur={() => setText(value)}
        />
      </div>
    </div>
  );
}

export default function BrandingPanel({
  settings,
  setSettings,
  notify,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
}) {
  const saved = settings.branding;
  const [draft, setDraft] = useState<Branding>(saved);
  const [logoUrl, setLogoUrl] = useState(saved.logo.startsWith("data:") ? "" : saved.logo);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty =
    draft.logo !== saved.logo ||
    draft.primaryColor !== saved.primaryColor ||
    draft.accentColor !== saved.accentColor ||
    draft.logoHeight !== saved.logoHeight ||
    draft.logoWidth !== saved.logoWidth;

  // Live preview: apply the draft colors to this page; restore the saved theme when leaving the tab
  useEffect(() => {
    const root = document.documentElement;
    const vars = themeVars(draft);
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    return () => {
      for (const k of Object.keys(vars)) root.style.removeProperty(k);
    };
  }, [draft]);

  const set = (patch: Partial<Branding>) => setDraft((d) => ({ ...d, ...patch }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      set({ logo: await fileToLogo(f) });
      setLogoUrl("");
    } catch (err: any) {
      notify({ type: "err", text: err.message });
    }
  };

  const applyUrl = () => {
    const v = logoUrl.trim();
    if (!isValidLogo(v)) {
      notify({ type: "err", text: "رابط غير صالح: استخدم رابط https://… أو مساراً يبدأ بـ / (مثل ‎/logo.png)" });
      return;
    }
    set({ logo: v });
  };

  const save = async (next: Branding = draft) => {
    setBusy(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { branding: next });
      setSettings(r.settings);
      setDraft(r.settings.branding);
      // keep the server-rendered theme tag in sync so the admin page matches the site after leaving this tab
      const tag = document.getElementById("site-theme");
      if (tag) tag.textContent = themeCss(r.settings.branding);
      notify({ type: "ok", text: "تم حفظ الهوية والألوان ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Logo */}
      <div className="card space-y-4">
        <h2 className="text-lg font-extrabold">🖼️ شعار الموقع (Logo)</h2>
        <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
          <SiteLogo logo={draft.logo} size="h-16 w-16" />
          <div className="text-sm">
            <div className="font-bold">{draft.logo ? "شعار مخصص" : "الشعار الافتراضي ⚽"}</div>
            <div className="text-xs text-slate-500">يظهر في هيدر الموقع وفي صفحة تسجيل الدخول</div>
          </div>
        </div>

        <div>
          <label className="label">رفع صورة الشعار (PNG / JPG / WEBP / GIF / SVG)</label>
          <input ref={fileRef} type="file" accept={ACCEPT} className="hidden" onChange={onFile} />
          <button type="button" className="btn-ghost w-full" onClick={() => fileRef.current?.click()}>
            ⬆️ اختيار صورة من جهازك
          </button>
          <p className="mt-1 text-xs text-slate-500">تُصغَّر الصورة تلقائياً إلى {MAX_SIDE}px وتُحفظ في قاعدة البيانات.</p>
        </div>

        <div>
          <label className="label">أو رابط / مسار صورة الشعار</label>
          <div className="flex gap-2">
            <input
              dir="ltr"
              className="input"
              placeholder="https://example.com/logo.png أو /logo.png"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
            />
            <button type="button" className="btn-ghost shrink-0" onClick={applyUrl} disabled={!logoUrl.trim()}>
              تطبيق
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn-danger w-full"
          disabled={!draft.logo}
          onClick={() => {
            set({ logo: "" });
            setLogoUrl("");
          }}
        >
          🗑️ حذف الشعار واستعادة الافتراضي
        </button>

        <LogoSizeField
          logo={draft.logo}
          siteName={settings.siteName}
          value={draft.logoHeight}
          width={draft.logoWidth}
          onChange={(v) => set({ logoHeight: v })}
          onWidthChange={(v) => set({ logoWidth: v })}
        />
      </div>

      {/* Colors */}
      <div className="card space-y-4">
        <h2 className="text-lg font-extrabold">🎨 ألوان الموقع (Theme)</h2>

        <div>
          <div className="label">ألوان جاهزة</div>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((p) => {
              const active = p.primary === draft.primaryColor && p.accent === draft.accentColor;
              return (
                <button
                  key={p.name}
                  type="button"
                  title={p.name}
                  aria-label={p.name}
                  onClick={() => set({ primaryColor: p.primary, accentColor: p.accent })}
                  className={`flex h-9 w-14 overflow-hidden rounded-lg ring-2 transition ${active ? "ring-slate-900" : "ring-slate-200 hover:ring-slate-400"}`}
                >
                  <span className="h-full w-1/2" style={{ background: p.primary }} />
                  <span className="h-full w-1/2" style={{ background: p.accent }} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField label="اللون الأساسي (Primary)" value={draft.primaryColor} onChange={(v) => set({ primaryColor: v })} />
          <ColorField label="اللون الثانوي / المساعد (Accent)" value={draft.accentColor} onChange={(v) => set({ accentColor: v })} />
        </div>

        <div>
          <div className="label">معاينة مباشرة</div>
          <div className="space-y-3 rounded-xl border border-slate-200 p-3">
            <div className="flex items-center gap-2 rounded-lg bg-white p-2 font-extrabold shadow-sm ring-1 ring-slate-100">
              <SiteLogo logo={draft.logo} />
              {settings.siteName}
            </div>
            <div className="rounded-xl bg-gradient-to-l from-sky-brand to-violet-brand p-3 text-center text-sm font-bold text-white">
              لافتة بألوان الموقع
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="btn-primary">زر أساسي</span>
              <span className="btn bg-violet-brand text-white">زر ثانوي</span>
              <span className="rounded-full bg-sky-brand/15 px-3 py-1 text-xs font-bold text-sky-dark">شارة</span>
              <span className="text-sm font-bold text-sky-dark underline">رابط</span>
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500">تُطبَّق الألوان على لوحة التحكم فوراً للمعاينة، وعلى الموقع بعد الحفظ.</p>
        </div>

        <button
          type="button"
          className="btn-ghost w-full"
          onClick={() => set({ primaryColor: DEFAULT_BRANDING.primaryColor, accentColor: DEFAULT_BRANDING.accentColor })}
        >
          ↺ استعادة الألوان الافتراضية
        </button>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3 lg:col-span-2">
        <span className="text-sm text-slate-600">{dirty ? "⚠️ لديك تغييرات غير محفوظة" : "✓ كل التغييرات محفوظة"}</span>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost" disabled={!dirty || busy} onClick={() => setDraft(saved)}>
            تراجع
          </button>
          <button type="button" className="btn-primary" disabled={!dirty || busy} onClick={() => save()}>
            {busy ? "جارِ الحفظ…" : "💾 حفظ الهوية والألوان"}
          </button>
        </div>
      </div>
    </div>
  );
}
