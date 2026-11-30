"use client";

import { useState } from "react";
import type { Settings } from "@/lib/types";
import { api } from "./api";
import type { Toast } from "./AdminApp";

const STORAGE_LABEL: Record<string, string> = {
  file: "ملف JSON محلي (data/db.json)",
  tmp: "ملف مؤقت على Vercel (/tmp) — غير دائم",
  supabase: "Supabase (دائم)",
};

export default function GeneralPanel({
  settings,
  setSettings,
  notify,
  storageMode,
  reload,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
  storageMode: string;
  reload: () => void;
}) {
  const [siteName, setSiteName] = useState(settings.siteName);

  const save = async () => {
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { siteName });
      setSettings(r.settings);
      notify({ type: "ok", text: "تم الحفظ ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  const reset = async () => {
    if (!confirm("إعادة إنشاء المباريات التجريبية بتواريخ اليوم؟ (لن تُحذف المباريات الأخرى)")) return;
    try {
      await api("/api/admin/reset", "POST");
      notify({ type: "ok", text: "تم تحديث البيانات التجريبية" });
      reload();
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card space-y-3">
        <h2 className="text-lg font-extrabold">إعدادات عامة</h2>
        <div>
          <label className="label">اسم الموقع</label>
          <input className="input" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={save}>
          حفظ
        </button>
      </div>

      <div className="card space-y-3 text-sm">
        <h2 className="text-lg font-extrabold">التخزين والأمان</h2>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">طريقة الحفظ الحالية</div>
          <div className="font-bold">{STORAGE_LABEL[storageMode] || storageMode}</div>
        </div>
        <p className="leading-7 text-slate-600">
          الدخول مقصور على البريد المحدد في <code className="rounded bg-slate-100 px-1">ADMIN_EMAIL</code>. لتغيير كلمة المرور عيّن{" "}
          <code className="rounded bg-slate-100 px-1">ADMIN_PASSWORD</code> و <code className="rounded bg-slate-100 px-1">ADMIN_SECRET</code>{" "}
          في ملف <code>.env.local</code> أو في إعدادات Vercel (أو فعّل Supabase Auth عبر <code>SUPABASE_ANON_KEY</code>).
        </p>
        <button className="btn-ghost" onClick={reset}>
          ↺ إعادة إنشاء المباريات التجريبية بتاريخ اليوم
        </button>
      </div>
    </div>
  );
}
