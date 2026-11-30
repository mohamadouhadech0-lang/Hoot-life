"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Match, NewsApiSettings, NewsArticle, NewsProvider, Settings } from "@/lib/types";
import { NEWS_PROVIDER_URLS } from "@/lib/news";
import { api, fromLocalInput, toLocalInput } from "./api";
import type { Toast } from "./AdminApp";
import RichEditor from "./RichEditor";

const PROVIDERS: { key: NewsProvider; label: string; hint: string }[] = [
  {
    key: "gnews",
    label: "GNews (gnews.io)",
    hint: "سجّل في gnews.io واحصل على مفتاح مجاني (100 طلب يومياً). يدعم العربية (lang=ar).",
  },
  {
    key: "newsapi",
    label: "NewsAPI (newsapi.org)",
    hint: "تنبيه: الخطة المجانية في NewsAPI تعمل من localhost فقط ولا تعمل على Vercel؛ تحتاج خطة مدفوعة للنشر.",
  },
  {
    key: "custom",
    label: "API مخصص (JSON)",
    hint: "رابط يعيد مصفوفة JSON (أو {articles|news|data|items: [...]}) بالحقول: title, summary/description, image, url, source, publishedAt, teams, competition. يُرسل المفتاح في Authorization: Bearer و x-api-key.",
  },
];

const EMPTY: Omit<NewsArticle, "id" | "origin"> = {
  title: "",
  summary: "",
  content: "",
  image: "",
  url: "",
  source: "",
  teams: "",
  competition: "",
  publishedAt: "",
  published: true,
};

type Draft = Partial<NewsArticle> & typeof EMPTY;

function ApiSettingsCard({
  settings,
  setSettings,
  notify,
  onSynced,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  notify: (t: Toast) => void;
  onSynced: () => void;
}) {
  const [cfg, setCfg] = useState<NewsApiSettings>(settings.newsApi);
  const [busy, setBusy] = useState<"" | "save" | "test" | "sync">("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [showKey, setShowKey] = useState(false);
  const prov = PROVIDERS.find((p) => p.key === cfg.provider)!;
  const set = <K extends keyof NewsApiSettings>(k: K, v: NewsApiSettings[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const save = async (silent = false) => {
    const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", { newsApi: cfg });
    setSettings(r.settings);
    if (!silent) notify({ type: "ok", text: "تم حفظ إعدادات API الأخبار ✓" });
  };

  const run = async (kind: "save" | "test" | "sync") => {
    setBusy(kind);
    setResult(null);
    try {
      if (kind === "save") await save();
      if (kind === "test") setResult(await api("/api/admin/news/test", "POST", cfg));
      if (kind === "sync") {
        await save(true);
        setResult(await api<{ ok: boolean; message: string }>("/api/admin/news/sync", "POST"));
        onSynced();
        const s = await api<{ settings: Settings }>("/api/admin/settings");
        setSettings(s.settings);
      }
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy("");
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">إعدادات API الأخبار</h2>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={cfg.enabled} onChange={(e) => set("enabled", e.target.checked)} />
          تفعيل جلب الأخبار
        </label>
      </div>

      <div>
        <label className="label">مزوّد الأخبار</label>
        <div className="grid gap-2 sm:grid-cols-3">
          {PROVIDERS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setCfg((c) => ({ ...c, provider: p.key, baseUrl: NEWS_PROVIDER_URLS[p.key] || c.baseUrl }))}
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

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">رابط الـ API (Endpoint)</label>
          <input dir="ltr" className="input" value={cfg.baseUrl} onChange={(e) => set("baseUrl", e.target.value)} placeholder="https://" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">مفتاح الـ API (API Key)</label>
          <div className="flex gap-2">
            <input dir="ltr" type={showKey ? "text" : "password"} className="input" value={cfg.apiKey} onChange={(e) => set("apiKey", e.target.value)} autoComplete="off" />
            <button type="button" className="btn-ghost" onClick={() => setShowKey((s) => !s)}>
              {showKey ? "إخفاء" : "إظهار"}
            </button>
          </div>
        </div>
        <div>
          <label className="label">كلمات البحث</label>
          <input className="input" value={cfg.query} onChange={(e) => set("query", e.target.value)} placeholder="كرة القدم" />
        </div>
        <div>
          <label className="label">اللغة</label>
          <select className="input" value={cfg.language} onChange={(e) => set("language", e.target.value)}>
            <option value="ar">العربية (ar)</option>
            <option value="en">English (en)</option>
            <option value="fr">Français (fr)</option>
            <option value="es">Español (es)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={cfg.autoSync} onChange={(e) => set("autoSync", e.target.checked)} />
          تحديث تلقائي
        </label>
        <label className="flex items-center gap-2 text-sm">
          كل
          <input type="number" min={5} className="input w-20" value={cfg.syncIntervalMinutes} onChange={(e) => set("syncIntervalMinutes", Number(e.target.value))} />
          دقيقة
        </label>
        <span className="text-xs text-slate-500">(يُنفَّذ في الخلفية عند زيارة صفحات المباريات)</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={!!busy} onClick={() => run("save")}>
          {busy === "save" ? "…" : "💾 حفظ الإعدادات"}
        </button>
        <button className="btn bg-amber-500 text-white hover:bg-amber-600" disabled={!!busy} onClick={() => run("test")}>
          {busy === "test" ? "جارِ الاختبار…" : "🔍 اختبار الاتصال"}
        </button>
        <button className="btn bg-emerald-600 text-white hover:bg-emerald-700" disabled={!!busy} onClick={() => run("sync")}>
          {busy === "sync" ? "جارِ المزامنة…" : "⟳ مزامنة الأخبار الآن"}
        </button>
      </div>

      {result && (
        <div className={`rounded-xl p-3 text-sm font-bold ${result.ok ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-red-50 text-red-700 ring-1 ring-red-200"}`}>
          {result.message}
        </div>
      )}

      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <span className="font-bold">آخر مزامنة: </span>
        <span dir="ltr">{settings.newsApi.lastSync ? new Date(settings.newsApi.lastSync).toLocaleString("en-GB") : "—"}</span>
        {settings.newsApi.lastSyncMessage && <span className="mr-2">— {settings.newsApi.lastSyncMessage}</span>}
      </div>
    </div>
  );
}

function Editor({
  draft,
  setDraft,
  teams,
  competitions,
  onSave,
  onCancel,
  busy,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
  teams: string[];
  competitions: string[];
  onSave: () => void;
  onCancel: () => void;
  busy: boolean;
}) {
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  return (
    <div className="card space-y-3 ring-2 ring-sky-brand/40">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold">{draft.id ? "تعديل الخبر" : "إضافة خبر جديد"}</h3>
        {draft.origin === "api" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">مجلوب من الـ API — سيُقفل بعد الحفظ</span>}
      </div>
      <div>
        <label className="label">العنوان *</label>
        <input className="input font-bold" value={draft.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div>
        <label className="label">الملخص</label>
        <textarea rows={3} className="input" value={draft.summary} onChange={(e) => set("summary", e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">رابط الصورة</label>
          <input dir="ltr" className="input" value={draft.image} onChange={(e) => set("image", e.target.value)} placeholder="https://…/image.jpg" />
          {draft.image && <img src={draft.image} alt="" className="mt-2 h-24 w-40 rounded-lg object-cover ring-1 ring-slate-200" />}
        </div>
        <div>
          <label className="label">رابط المصدر (اختياري — يُفتح عند النقر على الخبر)</label>
          <input dir="ltr" className="input" value={draft.url} onChange={(e) => set("url", e.target.value)} placeholder="https://" />
        </div>
        <div>
          <label className="label">الفرق المرتبطة (مفصولة بفواصل)</label>
          <input className="input" list="news-teams" value={draft.teams} onChange={(e) => set("teams", e.target.value)} placeholder="مثال: الهلال, النصر" />
          <datalist id="news-teams">
            {teams.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="label">البطولة المرتبطة</label>
          <input className="input" list="news-comps" value={draft.competition} onChange={(e) => set("competition", e.target.value)} />
          <datalist id="news-comps">
            {competitions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="label">المصدر</label>
          <input className="input" value={draft.source} onChange={(e) => set("source", e.target.value)} placeholder="مثال: هوت لايف" />
        </div>
        <div>
          <label className="label">تاريخ النشر</label>
          <input
            type="datetime-local"
            className="input"
            value={draft.publishedAt ? toLocalInput(draft.publishedAt) : ""}
            onChange={(e) => set("publishedAt", e.target.value ? fromLocalInput(e.target.value) : "")}
          />
        </div>
      </div>
      <p className="text-xs text-slate-500">اترك الفرق والبطولة فارغة ليظهر الخبر كخبر عام في كل المباريات.</p>
      <div>
        <label className="label">المحتوى الكامل (اختياري — يُعرض في صفحة الخبر داخل الموقع إن لم يوجد رابط مصدر)</label>
        <RichEditor value={draft.content} onChange={(v) => set("content", v)} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={draft.published} onChange={(e) => set("published", e.target.checked)} />
          منشور
        </label>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={onCancel} disabled={busy}>
            إلغاء
          </button>
          <button className="btn-primary" onClick={onSave} disabled={busy || !draft.title.trim()}>
            {busy ? "جارِ الحفظ…" : "💾 حفظ الخبر"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NewsPanel({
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
  const [news, setNews] = useState<NewsArticle[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [origin, setOrigin] = useState<"" | "manual" | "api">("");

  const load = useCallback(async () => {
    try {
      const r = await api<{ news: NewsArticle[] }>("/api/admin/news");
      setNews(r.news);
    } catch (e: any) {
      notify({ type: "err", text: e.message });
      setNews([]);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const teams = useMemo(() => [...new Set(matches.flatMap((m) => [m.home.name, m.away.name]).filter(Boolean))].sort(), [matches]);
  const competitions = useMemo(() => [...new Set(matches.map((m) => m.competition).filter(Boolean))].sort(), [matches]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (news || []).filter(
      (a) => (!origin || a.origin === origin) && (!t || [a.title, a.teams, a.competition, a.source].join(" ").toLowerCase().includes(t))
    );
  }, [news, q, origin]);

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      if (draft.id) {
        const r = await api<{ article: NewsArticle }>(`/api/admin/news/${draft.id}`, "PUT", draft);
        setNews((n) => (n || []).map((a) => (a.id === r.article.id ? r.article : a)));
      } else {
        const r = await api<{ article: NewsArticle }>("/api/admin/news", "POST", draft);
        setNews((n) => [r.article, ...(n || [])]);
      }
      setDraft(null);
      notify({ type: "ok", text: "تم حفظ الخبر ✓" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
    setBusy(false);
  };

  const remove = async (a: NewsArticle) => {
    if (!confirm(`حذف الخبر «${a.title}»؟`)) return;
    try {
      await api(`/api/admin/news/${a.id}`, "DELETE");
      setNews((n) => (n || []).filter((x) => x.id !== a.id));
      notify({ type: "ok", text: "تم حذف الخبر" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  const togglePublish = async (a: NewsArticle) => {
    try {
      const r = await api<{ article: NewsArticle }>(`/api/admin/news/${a.id}`, "PUT", { published: !a.published });
      setNews((n) => (n || []).map((x) => (x.id === a.id ? r.article : x)));
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  return (
    <div className="space-y-4">
      <ApiSettingsCard settings={settings} setSettings={setSettings} notify={notify} onSynced={load} />

      {draft && (
        <Editor key={draft.id || "new"} draft={draft} setDraft={setDraft} teams={teams} competitions={competitions} onSave={save} onCancel={() => setDraft(null)} busy={busy} />
      )}

      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            الأخبار <span className="text-sm font-normal text-slate-500">({news?.length ?? "…"})</span>
          </h2>
          <button className="btn-primary" onClick={() => setDraft({ ...EMPTY, publishedAt: new Date().toISOString() })}>
            ＋ إضافة خبر
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <input className="input max-w-xs" placeholder="بحث بالعنوان / الفريق / البطولة…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input w-auto" value={origin} onChange={(e) => setOrigin(e.target.value as typeof origin)}>
            <option value="">كل المصادر</option>
            <option value="manual">يدوية</option>
            <option value="api">من الـ API</option>
          </select>
        </div>

        {news === null ? (
          <p className="p-6 text-center text-sm text-slate-500">جارِ التحميل…</p>
        ) : !shown.length ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">لا توجد أخبار. أضف خبراً يدوياً أو فعّل المزامنة من الـ API.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((a) => (
              <li key={a.id} className="flex items-start gap-3 py-3">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {a.image ? <img src={a.image} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : <div className="grid h-full place-items-center text-xl">📰</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-bold text-slate-800">{a.title}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                    <span className={`rounded px-1.5 py-0.5 font-bold ${a.origin === "api" ? "bg-sky-100 text-sky-700" : "bg-violet-100 text-violet-700"}`}>
                      {a.origin === "api" ? "API" : "يدوي"}
                    </span>
                    {a.locked && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-700">🔒 معدّل</span>}
                    {!a.published && <span className="rounded bg-slate-200 px-1.5 py-0.5 font-bold text-slate-600">مسودة</span>}
                    {a.teams && <span className="text-slate-500">👥 {a.teams}</span>}
                    {a.competition && <span className="text-slate-500">🏆 {a.competition}</span>}
                    <span dir="ltr" className="text-slate-400">
                      {new Date(a.publishedAt).toLocaleString("en-GB")}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                  <button className="btn-ghost px-2.5 py-1.5 text-xs" onClick={() => togglePublish(a)} title={a.published ? "إخفاء" : "نشر"}>
                    {a.published ? "إخفاء" : "نشر"}
                  </button>
                  <button
                    className="btn-ghost px-2.5 py-1.5 text-xs"
                    onClick={() => {
                      setDraft({ ...a });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    تعديل
                  </button>
                  <button className="btn-danger px-2.5 py-1.5 text-xs" onClick={() => remove(a)}>
                    حذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
