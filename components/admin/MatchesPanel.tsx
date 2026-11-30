"use client";

import { useMemo, useState } from "react";
import type { Match } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import TeamLogo from "../TeamLogo";
import { api } from "./api";
import MatchEditor from "./MatchEditor";
import type { Toast } from "./AdminApp";

export function emptyMatch(): Match {
  const k = new Date(Date.now() + 2 * 3600000);
  k.setMinutes(0, 0, 0);
  return {
    id: "",
    home: { name: "", logo: "" },
    away: { name: "", logo: "" },
    homeScore: null,
    awayScore: null,
    status: "upcoming",
    kickoff: k.toISOString(),
    channel: "",
    country: "",
    competition: "",
    servers: [],
    coverage: { title: "", body: "", homeLineup: "", awayLineup: "", published: false },
    source: "manual",
  };
}

const STATUS_CLS = { live: "bg-maroon text-white", finished: "bg-slate-700 text-white", upcoming: "bg-slate-200 text-slate-700" };

export default function MatchesPanel({
  matches,
  setMatches,
  notify,
  reload,
}: {
  matches: Match[];
  setMatches: (m: Match[]) => void;
  notify: (t: Toast) => void;
  reload: () => void;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | Match["status"]>("");
  const [editing, setEditing] = useState<Match | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...matches]
      .filter((m) => !status || m.status === status)
      .filter(
        (m) => !s || [m.home.name, m.away.name, m.competition, m.country, m.channel].join(" ").toLowerCase().includes(s)
      )
      .sort((a, b) => b.kickoff.localeCompare(a.kickoff));
  }, [matches, q, status]);

  const save = async (m: Match) => {
    try {
      if (m.id) {
        const r = await api<{ match: Match }>(`/api/admin/matches/${m.id}`, "PUT", m);
        setMatches(matches.map((x) => (x.id === m.id ? r.match : x)));
      } else {
        const r = await api<{ match: Match }>("/api/admin/matches", "POST", m);
        setMatches([...matches, r.match]);
      }
      notify({ type: "ok", text: "تم حفظ المباراة ✓" });
      setEditing(null);
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  const remove = async (m: Match) => {
    if (!confirm(`حذف مباراة ${m.home.name} × ${m.away.name}؟`)) return;
    try {
      await api(`/api/admin/matches/${m.id}`, "DELETE");
      setMatches(matches.filter((x) => x.id !== m.id));
      notify({ type: "ok", text: "تم الحذف" });
    } catch (e: any) {
      notify({ type: "err", text: e.message });
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center">
        <input className="input sm:max-w-xs" placeholder="بحث: فريق، بطولة، قناة…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:max-w-[10rem]" value={status} onChange={(e) => setStatus(e.target.value as any)}>
          <option value="">كل الحالات</option>
          <option value="live">جارية الآن</option>
          <option value="upcoming">لم تبدأ بعد</option>
          <option value="finished">انتهت</option>
        </select>
        <div className="flex gap-2 sm:mr-auto">
          <button className="btn-ghost" onClick={reload}>
            ↻ تحديث
          </button>
          <button className="btn-primary" onClick={() => setEditing(emptyMatch())}>
            + إضافة مباراة يدوياً
          </button>
        </div>
      </div>

      <div className="card overflow-hidden p-0 sm:p-0">
        <div className="hidden grid-cols-[1.6fr_1fr_0.8fr_0.8fr_auto] gap-3 border-b bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 md:grid">
          <span>المباراة</span>
          <span>البطولة / القناة</span>
          <span>الموعد</span>
          <span>المحتوى</span>
          <span>إجراءات</span>
        </div>
        {list.length === 0 && <p className="p-8 text-center text-slate-500">لا توجد مباريات</p>}
        <ul className="divide-y">
          {list.map((m) => (
            <li key={m.id} className="grid gap-2 px-4 py-3 md:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_auto] md:items-center md:gap-3">
              <div className="flex items-center gap-2">
                <TeamLogo name={m.home.name} logo={m.home.logo} size={28} />
                <span className="font-bold">{m.home.name}</span>
                <span className="rounded bg-slate-100 px-2 text-sm font-black tabular-nums">
                  {m.status === "upcoming" ? "vs" : `${m.homeScore ?? 0} - ${m.awayScore ?? 0}`}
                </span>
                <span className="font-bold">{m.away.name}</span>
                <TeamLogo name={m.away.name} logo={m.away.logo} size={28} />
              </div>
              <div className="text-sm text-slate-600">
                <div>{[m.country, m.competition].filter(Boolean).join(" - ")}</div>
                <div className="text-xs text-slate-400">📺 {m.channel || "—"}</div>
              </div>
              <div className="text-sm">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_CLS[m.status]}`}>{STATUS_LABELS[m.status]}</span>
                <div dir="ltr" className="mt-1 text-right text-xs text-slate-500">
                  {new Date(m.kickoff).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                </div>
              </div>
              <div className="flex flex-wrap gap-1 text-[11px]">
                <span className={`rounded px-1.5 py-0.5 ${m.servers.length ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                  ▶ {m.servers.length} سيرفر
                </span>
                <span className={`rounded px-1.5 py-0.5 ${m.coverage.published ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-400"}`}>
                  📝 {m.coverage.published ? "منشورة" : "لا تغطية"}
                </span>
                {m.source === "api" && <span className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-700">API{m.locked ? " 🔒" : ""}</span>}
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost px-3 py-1.5" onClick={() => setEditing(m)}>
                  تعديل
                </button>
                <a className="btn-ghost px-3 py-1.5" href={`/match/${m.id}`} target="_blank" rel="noreferrer">
                  عرض
                </a>
                <button className="btn-danger px-3 py-1.5" onClick={() => remove(m)}>
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {editing && <MatchEditor initial={editing} onClose={() => setEditing(null)} onSave={save} />}
    </div>
  );
}
