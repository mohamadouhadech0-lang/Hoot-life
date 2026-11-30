"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import {
  DAY_DEFAULT_LABEL,
  DAY_FONT_MAX,
  DAY_FONT_MIN,
  DAY_KEYS,
  DAY_SIZE_PRESETS,
  DEFAULT_DAY_TABS,
  type DayKey,
  type DayTabStyle,
  type DayTabsSettings,
  type DayTabsSize,
} from "@/lib/dayTabs";
import { normalizeHex } from "@/lib/branding";
import DayTabs from "../DayTabs";
import { api } from "./api";
import type { Toast } from "./AdminApp";

const NAMES: Record<DayKey, string> = { yesterday: "زر الأمس", today: "زر اليوم", tomorrow: "زر الغد" };

/** Optional color: empty = theme default. */
function ColorPick({ label, value, fallback, onChange }: { label: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          aria-label={label}
          value={value || fallback}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
        />
        <input
          dir="ltr"
          className="input min-w-0 font-mono text-xs"
          placeholder="افتراضي"
          value={text}
          maxLength={7}
          onChange={(e) => {
            setText(e.target.value);
            if (!e.target.value.trim()) onChange("");
            else {
              const hex = normalizeHex(e.target.value);
              if (hex) onChange(hex);
            }
          }}
          onBlur={() => setText(value)}
        />
        {value && (
          <button type="button" title="استعادة الافتراضي" className="shrink-0 text-xs text-slate-400 hover:text-slate-700" onClick={() => onChange("")}>
            ↺
          </button>
        )}
      </div>
    </div>
  );
}

const FALLBACK: Record<DayKey, string> = { yesterday: "#f0625f", today: "#29a9e1", tomorrow: "#7b5cd6" };

export default function DayTabsPanel({
  settings,
  setSettings,
  notify,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
}) {
  const saved = settings.dayTabs;
  const [draft, setDraft] = useState<DayTabsSettings>(saved);
  const [preview, setPreview] = useState<DayKey>("today");
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const set = (patch: Partial<DayTabsSettings>) => setDraft((d) => ({ ...d, ...patch }));
  const setTab = (k: DayKey, patch: Partial<DayTabStyle>) =>
    setDraft((d) => ({ ...d, tabs: { ...d.tabs, [k]: { ...d.tabs[k], ...patch } } }));

  /** Copy one button's colors to all three (global style). */
  const applyToAll = (k: DayKey) =>
    setDraft((d) => {
      const { bg, activeBg, text } = d.tabs[k];
      const tabs = { ...d.tabs };
      for (const key of DAY_KEYS) tabs[key] = { ...tabs[key], bg, activeBg, text };
      return { ...d, tabs };
    });

  const save = async () => {
    setBusy(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { dayTabs: draft });
      setSettings(r.settings);
      setDraft(r.settings.dayTabs);
      notify({ type: "ok", text: "تم حفظ إعدادات أزرار الأيام ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      {/* Preview */}
      <div className="card space-y-3">
        <h2 className="text-lg font-extrabold">👁️ معاينة مباشرة</h2>
        <div className="rounded-xl bg-slate-50 p-4 pb-6">
          <DayTabs settings={draft} active={preview} onSelect={setPreview} />
        </div>
        <p className="text-xs text-slate-500">اضغط على أي زر في المعاينة لرؤية شكله في الحالة النشطة (المحددة).</p>
      </div>

      {/* Size */}
      <div className="card space-y-4">
        <h2 className="text-lg font-extrabold">📏 الحجم والخط</h2>
        <div>
          <div className="label">حجم الأزرار</div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(DAY_SIZE_PRESETS) as DayTabsSize[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set({ size: s })}
                className={`rounded-lg px-4 py-2 text-sm font-bold ring-1 transition ${
                  draft.size === s ? "bg-sky-brand text-white ring-sky-brand" : "bg-white text-slate-600 ring-slate-200 hover:ring-slate-400"
                }`}
              >
                {DAY_SIZE_PRESETS[s].name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="day-font" className="label">
            حجم الخط: {draft.fontSize ? `${draft.fontSize}px` : `تلقائي (${DAY_SIZE_PRESETS[draft.size].font}px)`}
          </label>
          <div className="flex items-center gap-3">
            <input
              id="day-font"
              type="range"
              dir="ltr"
              min={DAY_FONT_MIN}
              max={DAY_FONT_MAX}
              value={draft.fontSize || DAY_SIZE_PRESETS[draft.size].font}
              onChange={(e) => set({ fontSize: Number(e.target.value) })}
              className="h-2 flex-1 cursor-pointer accent-sky-brand"
            />
            <button type="button" className="btn-ghost shrink-0 text-xs" disabled={!draft.fontSize} onClick={() => set({ fontSize: 0 })}>
              تلقائي
            </button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorPick
            label="لون الحدود / الإطار للزر النشط"
            value={draft.borderColor}
            fallback="#cbd5e1"
            onChange={(v) => set({ borderColor: v })}
          />
          <label className="flex items-center gap-2 self-end rounded-xl bg-slate-50 p-3 text-sm">
            <input type="checkbox" checked={draft.shadow} onChange={(e) => set({ shadow: e.target.checked })} />
            إظهار ظل أسفل الزر النشط
          </label>
        </div>
      </div>

      {/* Per button */}
      <div className="grid gap-4 lg:grid-cols-3">
        {DAY_KEYS.map((k) => {
          const t = draft.tabs[k];
          return (
            <div key={k} className="card space-y-3">
              <h3 className="font-extrabold">{NAMES[k]}</h3>
              <div>
                <label className="label">النص الظاهر</label>
                <input
                  className="input"
                  maxLength={40}
                  placeholder={DAY_DEFAULT_LABEL[k]}
                  value={t.label}
                  onChange={(e) => setTab(k, { label: e.target.value })}
                />
                <p className="mt-1 text-[11px] text-slate-400">اتركه فارغاً لاستخدام «{DAY_DEFAULT_LABEL[k]}»</p>
              </div>
              <ColorPick label="لون الخلفية" value={t.bg} fallback={FALLBACK[k]} onChange={(v) => setTab(k, { bg: v })} />
              <ColorPick
                label="لون الخلفية عند التحديد (النشط)"
                value={t.activeBg}
                fallback={t.bg || FALLBACK[k]}
                onChange={(v) => setTab(k, { activeBg: v })}
              />
              <ColorPick label="لون النص" value={t.text} fallback="#ffffff" onChange={(v) => setTab(k, { text: v })} />
              <button type="button" className="btn-ghost w-full text-xs" onClick={() => applyToAll(k)}>
                ⇆ تطبيق ألوان هذا الزر على كل الأزرار
              </button>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">
        الألوان الفارغة تتبع ألوان الموقع تلقائياً (زر اليوم = اللون الأساسي، زر الغد = اللون الثانوي، زر الأمس = المرجاني).
      </p>

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-slate-600">{dirty ? "⚠️ لديك تغييرات غير محفوظة" : "✓ كل التغييرات محفوظة"}</span>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => setDraft(DEFAULT_DAY_TABS)}>
            ↺ الإعدادات الافتراضية
          </button>
          <button type="button" className="btn-ghost" disabled={!dirty || busy} onClick={() => setDraft(saved)}>
            تراجع
          </button>
          <button type="button" className="btn-primary" disabled={!dirty || busy} onClick={save}>
            {busy ? "جارِ الحفظ…" : "💾 حفظ أزرار الأيام"}
          </button>
        </div>
      </div>
    </div>
  );
}
