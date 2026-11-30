"use client";

import { useEffect, useState } from "react";
import type { StandingRow } from "@/lib/types";
import { points, sortStandings } from "@/lib/types";
import { api } from "./api";

const NUM_FIELDS: { key: keyof Omit<StandingRow, "team">; label: string }[] = [
  { key: "played", label: "لعب" },
  { key: "won", label: "فوز" },
  { key: "drawn", label: "تعادل" },
  { key: "lost", label: "خسارة" },
  { key: "gf", label: "له" },
  { key: "ga", label: "عليه" },
];

const blank = (team = ""): StandingRow => ({ team, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0 });

export default function StandingsEditor({ competition, highlight }: { competition: string; highlight: string[] }) {
  const [rows, setRows] = useState<StandingRow[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "saving">("loading");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!competition.trim()) {
      setState("ready");
      return;
    }
    setState("loading");
    api<{ rows: StandingRow[] }>(`/api/admin/standings?competition=${encodeURIComponent(competition.trim())}`)
      .then((r) => setRows(r.rows))
      .catch((e) => setMsg({ ok: false, text: e.message }))
      .finally(() => setState("ready"));
  }, [competition]);

  if (!competition.trim()) {
    return <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">أدخل اسم البطولة في تبويب «بيانات المباراة» أولاً.</p>;
  }
  if (state === "loading") return <p className="p-6 text-center text-slate-500">جارِ التحميل…</p>;

  const set = (i: number, patch: Partial<StandingRow>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const addMatchTeams = () => {
    const missing = highlight.filter((t) => t.trim() && !rows.some((r) => r.team === t));
    setRows((r) => [...r, ...missing.map((t) => blank(t))]);
  };

  const save = async () => {
    setState("saving");
    setMsg(null);
    try {
      const r = await api<{ rows: StandingRow[] }>("/api/admin/standings", "PUT", { competition: competition.trim(), rows });
      setRows(sortStandings(r.rows));
      setMsg({ ok: true, text: "تم حفظ جدول الترتيب ✓" });
    } catch (e: any) {
      setMsg({ ok: false, text: e.message });
    }
    setState("ready");
  };

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
        جدول ترتيب بطولة <strong>«{competition}»</strong> — يُعرض في تبويب «الترتيب» لكل مباريات هذه البطولة. النقاط تُحسب تلقائياً (فوز = 3،
        تعادل = 1). يُحفظ بزر مستقل عن حفظ المباراة.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-xs text-slate-500">
              <th className="p-1 text-right">الفريق</th>
              {NUM_FIELDS.map((f) => (
                <th key={f.key} className="w-16 p-1">
                  {f.label}
                </th>
              ))}
              <th className="w-14 p-1">نقاط</th>
              <th className="w-10 p-1" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={highlight.includes(r.team) ? "bg-sky-50" : ""}>
                <td className="p-1">
                  <input className="input py-1.5" value={r.team} onChange={(e) => set(i, { team: e.target.value })} />
                </td>
                {NUM_FIELDS.map((f) => (
                  <td key={f.key} className="p-1">
                    <input
                      type="number"
                      min={0}
                      className="input px-1 py-1.5 text-center"
                      value={r[f.key]}
                      onChange={(e) => set(i, { [f.key]: Math.max(0, parseInt(e.target.value) || 0) })}
                    />
                  </td>
                ))}
                <td className="p-1 text-center font-black tabular-nums">{points(r)}</td>
                <td className="p-1">
                  <button
                    type="button"
                    className="btn-danger px-2 py-1"
                    onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
                    aria-label="حذف الصف"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-6 text-center text-slate-400">لا يوجد ترتيب لهذه البطولة بعد</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={() => setRows((r) => [...r, blank()])}>
          + إضافة فريق
        </button>
        <button type="button" className="btn-ghost" onClick={addMatchTeams}>
          + إضافة فريقي المباراة
        </button>
        <button type="button" className="btn-primary mr-auto" disabled={state === "saving"} onClick={save}>
          {state === "saving" ? "جارِ الحفظ…" : "💾 حفظ الترتيب"}
        </button>
      </div>
      {msg && (
        <p className={`rounded-lg p-2.5 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
