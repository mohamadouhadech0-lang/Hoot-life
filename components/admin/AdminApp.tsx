"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Match, Settings } from "@/lib/types";
import { api } from "./api";
import Login from "./Login";
import MatchesPanel from "./MatchesPanel";
import ApiPanel from "./ApiPanel";
import NewsPanel from "./NewsPanel";
import PlayerThemePanel from "./PlayerThemePanel";
import UiPanel from "./UiPanel";
import AdsPanel from "./AdsPanel";
import GeneralPanel from "./GeneralPanel";
import BrandingPanel from "./BrandingPanel";
import DayTabsPanel from "./DayTabsPanel";
import SiteLogo from "../SiteLogo";

type Tab = "matches" | "api" | "news" | "ui" | "player" | "ads" | "branding" | "daytabs" | "general";

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "matches", label: "إدارة المباريات", icon: "⚽" },
  { key: "api", label: "إعدادات API", icon: "🔌" },
  { key: "news", label: "الأخبار (News)", icon: "📰" },
  { key: "ui", label: "قوالب الواجهة", icon: "🧩" },
  { key: "player", label: "ألوان البث المباشر", icon: "🎬" },
  { key: "ads", label: "الإعلانات", icon: "📢" },
  { key: "branding", label: "الهوية والألوان", icon: "🎨" },
  { key: "daytabs", label: "أزرار الأيام", icon: "📅" },
  { key: "general", label: "عام", icon: "⚙️" },
];

export interface Toast {
  type: "ok" | "err";
  text: string;
}

type Phase = "loading" | "login" | "error" | "ready";

export default function AdminApp({ initialSiteName = "", initialLogo = "" }: { initialSiteName?: string; initialLogo?: string }) {
  // "loading" always ends in login / error / ready — every request has a timeout and every failure is caught
  const [phase, setPhase] = useState<Phase>("loading");
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<Tab>("matches");
  const [matches, setMatches] = useState<Match[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [storageMode, setStorageMode] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [email, setEmail] = useState("");
  const phaseRef = useRef<Phase>("loading");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const notify = useCallback((t: Toast) => {
    setToast(t);
    setTimeout(() => setToast(null), 5000);
  }, []);

  const load = useCallback(async () => {
    const wasReady = phaseRef.current === "ready";
    if (!wasReady) setPhase("loading");
    try {
      // 1) Session check first (does not touch the database)
      const me = await api<{ admin: boolean; email: string | null }>("/api/auth/me");
      if (!me.admin) {
        setPhase("login");
        return;
      }
      setEmail(me.email || "");
      // 2) Data
      const [m, s] = await Promise.all([
        api<{ matches: Match[] }>("/api/admin/matches"),
        api<{ settings: Settings; storageMode: string }>("/api/admin/settings"),
      ]);
      setMatches(m.matches);
      setSettings(s.settings);
      setStorageMode(s.storageMode);
      setLoadError("");
      setPhase("ready");
    } catch (e: any) {
      if (e?.status === 401) {
        setPhase("login");
      } else if (wasReady) {
        notify({ type: "err", text: e?.message || "فشل تحديث البيانات" }); // keep the dashboard, just report
      } else {
        setLoadError(e?.message || "خطأ غير معروف");
        setPhase("error");
      }
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const logout = async () => {
    await api("/api/auth/logout", "POST").catch(() => {});
    setPhase("login");
  };

  if (phase === "loading") {
    return (
      <div className="grid min-h-screen place-items-center text-slate-500">
        <div className="flex items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-sky-brand border-t-transparent" />
          جارِ التحميل…
        </div>
      </div>
    );
  }
  if (phase === "login") return <Login onSuccess={load} siteName={settings?.siteName || initialSiteName} logo={settings ? settings.branding.logo : initialLogo} />;
  if (phase === "error") {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 p-4">
        <div role="alert" className="w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-xl ring-1 ring-red-200">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-2xl">⚠️</div>
          <h1 className="text-lg font-black text-slate-800">تعذّر تحميل لوحة التحكم</h1>
          <p dir="auto" className="mt-3 break-words rounded-lg bg-red-50 p-3 text-sm leading-7 text-red-700">
            {loadError}
          </p>
          <p className="mt-3 text-xs leading-6 text-slate-500">
            إذا كنت تستخدم Supabase: تأكد من صحة SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY ومن تنفيذ ملف supabase.sql، ثم أعد النشر.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button className="btn-primary" onClick={load}>
              ↻ إعادة المحاولة
            </button>
            <button className="btn-ghost" onClick={logout}>
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-3">
          <div className="flex items-center gap-2 font-extrabold">
            <SiteLogo logo={settings?.branding.logo} />
            لوحة التحكم
            <span className="hidden text-sm font-normal text-slate-400 sm:inline">— {settings?.siteName}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {email && (
              <span dir="ltr" className="hidden rounded-lg bg-emerald-500/20 px-2 py-1 text-xs text-emerald-200 md:inline" title="الحساب المسجّل">
                ✓ {email}
              </span>
            )}
            <Link href="/" target="_blank" className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">
              عرض الموقع ↗
            </Link>
            <button onClick={logout} className="rounded-lg bg-red-500/80 px-3 py-1.5 hover:bg-red-500">
              خروج
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap rounded-t-lg px-4 py-2 text-sm font-bold transition ${
                tab === t.key ? "bg-slate-100 text-slate-900" : "text-slate-300 hover:text-white"
              }`}
            >
              <span className="ml-1">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {storageMode === "tmp" && (
        <div className="mx-auto mt-4 max-w-6xl px-3">
          <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
            ⚠️ الموقع يعمل على Vercel بتخزين مؤقت (/tmp) — ستُفقد التعديلات عند إعادة تشغيل الخادم. اربط Supabase (راجع README)
            لحفظ دائم.
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-3 py-5">
        {tab === "matches" && <MatchesPanel matches={matches} setMatches={setMatches} notify={notify} reload={load} />}
        {tab === "api" && settings && (
          <ApiPanel settings={settings} setSettings={setSettings} notify={notify} reload={load} />
        )}
        {tab === "news" && settings && <NewsPanel settings={settings} setSettings={setSettings} matches={matches} notify={notify} />}
        {tab === "ui" && settings && <UiPanel settings={settings} setSettings={setSettings} matches={matches} notify={notify} />}
        {tab === "player" && settings && <PlayerThemePanel settings={settings} setSettings={setSettings} notify={notify} />}
        {tab === "ads" && settings && <AdsPanel settings={settings} setSettings={setSettings} notify={notify} />}
        {tab === "branding" && settings && <BrandingPanel settings={settings} setSettings={setSettings} notify={notify} />}
        {tab === "daytabs" && settings && <DayTabsPanel settings={settings} setSettings={setSettings} notify={notify} />}
        {tab === "general" && settings && (
          <GeneralPanel settings={settings} setSettings={setSettings} notify={notify} storageMode={storageMode} reload={load} />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-bold text-white shadow-xl ${
            toast.type === "ok" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
