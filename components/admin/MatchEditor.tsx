"use client";

import { useState } from "react";
import type { Match, Quality, StreamServer } from "@/lib/types";
import { QUALITIES } from "@/lib/types";
import TeamLogo from "../TeamLogo";
import RichEditor from "./RichEditor";
import StandingsEditor from "./StandingsEditor";
import { fromLocalInput, toLocalInput } from "./api";

type Sub = "info" | "servers" | "coverage" | "standings";

export default function MatchEditor({
  initial,
  onClose,
  onSave,
}: {
  initial: Match;
  onClose: () => void;
  onSave: (m: Match) => Promise<void>;
}) {
  const [m, setM] = useState<Match>(() => structuredClone(initial));
  const [sub, setSub] = useState<Sub>("info");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Match>(k: K, v: Match[K]) => setM((p) => ({ ...p, [k]: v }));
  const setCov = (k: keyof Match["coverage"], v: any) => setM((p) => ({ ...p, coverage: { ...p.coverage, [k]: v } }));
  const setServer = (i: number, patch: Partial<StreamServer>) =>
    setM((p) => ({ ...p, servers: p.servers.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const addServer = () =>
    setM((p) => ({
      ...p,
      servers: [...p.servers, { id: `s${Date.now().toString(36)}`, name: `سيرفر ${p.servers.length + 1}`, type: "html", content: "" }],
    }));
  const moveServer = (i: number, d: -1 | 1) =>
    setM((p) => {
      const s = [...p.servers];
      const j = i + d;
      if (j < 0 || j >= s.length) return p;
      [s[i], s[j]] = [s[j], s[i]];
      return { ...p, servers: s };
    });

  const submit = async () => {
    if (!m.home.name.trim() || !m.away.name.trim()) {
      alert("أدخل اسمي الفريقين");
      setSub("info");
      return;
    }
    setBusy(true);
    await onSave(m);
    setBusy(false);
  };

  const scoreVal = (v: number | null) => (v === null ? "" : String(v));
  const parseScore = (v: string) => (v === "" ? null : Math.max(0, parseInt(v) || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-slate-900/60 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        className="flex max-h-screen w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-extrabold">{m.id ? "تعديل المباراة" : "إضافة مباراة جديدة"}</h2>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100" aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto border-b bg-slate-50 px-3 pt-2">
          {(
            [
              ["info", "بيانات المباراة"],
              ["servers", `سيرفرات البث (${m.servers.length})`],
              ["coverage", "التشكيلة والأخبار"],
              ["standings", "الترتيب"],
            ] as [Sub, string][]
          ).map(([k, l]) => (
            <button
              key={k}
              onClick={() => setSub(k)}
              className={`whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-bold ${sub === k ? "bg-white text-sky-dark ring-1 ring-slate-200" : "text-slate-500"}`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {sub === "info" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {(["home", "away"] as const).map((side) => (
                  <fieldset key={side} className="rounded-xl border p-3">
                    <legend className="px-1 text-sm font-bold text-slate-600">
                      {side === "home" ? "الفريق المستضيف (يمين)" : "الفريق الضيف (يسار)"}
                    </legend>
                    <div className="flex items-start gap-3">
                      <TeamLogo name={m[side].name || "؟"} logo={m[side].logo} size={48} />
                      <div className="flex-1 space-y-2">
                        <input
                          className="input"
                          placeholder="اسم الفريق"
                          value={m[side].name}
                          onChange={(e) => set(side, { ...m[side], name: e.target.value })}
                        />
                        <input
                          className="input"
                          dir="ltr"
                          placeholder="رابط الشعار https://…"
                          value={m[side].logo}
                          onChange={(e) => set(side, { ...m[side], logo: e.target.value })}
                        />
                      </div>
                    </div>
                  </fieldset>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="label">الحالة</label>
                  <select className="input" value={m.status} onChange={(e) => set("status", e.target.value as Match["status"])}>
                    <option value="upcoming">لم تبدأ بعد</option>
                    <option value="live">جارية الآن</option>
                    <option value="finished">انتهت</option>
                  </select>
                </div>
                <div>
                  <label className="label">أهداف المستضيف</label>
                  <input
                    type="number"
                    min={0}
                    className="input"
                    value={scoreVal(m.homeScore)}
                    onChange={(e) => set("homeScore", parseScore(e.target.value))}
                  />
                </div>
                <div>
                  <label className="label">أهداف الضيف</label>
                  <input
                    type="number"
                    min={0}
                    className="input"
                    value={scoreVal(m.awayScore)}
                    onChange={(e) => set("awayScore", parseScore(e.target.value))}
                  />
                </div>
                <div>
                  <label className="label">موعد الانطلاق (بتوقيت جهازك)</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={toLocalInput(m.kickoff)}
                    onChange={(e) => e.target.value && set("kickoff", fromLocalInput(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">القناة الناقلة</label>
                  <input className="input" value={m.channel} onChange={(e) => set("channel", e.target.value)} />
                </div>
                <div>
                  <label className="label">الدولة</label>
                  <input className="input" value={m.country} onChange={(e) => set("country", e.target.value)} />
                </div>
                <div>
                  <label className="label">البطولة</label>
                  <input className="input" value={m.competition} onChange={(e) => set("competition", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">شعار البطولة (رابط صورة — اختياري)</label>
                <input
                  dir="ltr"
                  className="input"
                  placeholder="https://…/league.png"
                  value={m.competitionLogo || ""}
                  onChange={(e) => set("competitionLogo", e.target.value)}
                />
              </div>

              {m.source === "api" && (
                <label className="flex items-center gap-2 rounded-xl bg-sky-50 p-3 text-sm">
                  <input type="checkbox" checked={!!m.locked} onChange={(e) => set("locked", e.target.checked)} />
                  قفل المباراة: لا تسمح للتحديث التلقائي من الـ API بالكتابة فوق تعديلاتي
                </label>
              )}
            </>
          )}

          {sub === "servers" && (
            <>
              <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                الصق كود التضمين (iframe / HTML / سكربت المشغّل المرخّص) أو رابط المشغّل المباشر. يظهر كل سيرفر كزر في صفحة المباراة
                للتبديل بين السيرفرات / الجودات.
              </p>
              {m.servers.length === 0 && <p className="py-6 text-center text-slate-400">لا توجد سيرفرات بعد</p>}
              {m.servers.map((s, i) => (
                <div key={s.id} className="space-y-2 rounded-xl border p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-sky-brand text-xs font-bold text-white">{i + 1}</span>
                    <input
                      className="input max-w-[14rem]"
                      placeholder="اسم السيرفر / الجودة"
                      value={s.name}
                      onChange={(e) => setServer(i, { name: e.target.value })}
                    />
                    <select className="input max-w-[12rem]" value={s.type} onChange={(e) => setServer(i, { type: e.target.value as any })}>
                      <option value="html">كود تضمين HTML / iframe</option>
                      <option value="url">رابط صفحة مشغّل (URL)</option>
                      <option value="video">ملف فيديو مباشر (mp4 / m3u8)</option>
                    </select>
                    <select
                      className="input max-w-[7rem]"
                      value={s.quality || ""}
                      onChange={(e) => setServer(i, { quality: e.target.value as Quality })}
                      title="الجودة"
                    >
                      {QUALITIES.map((q) => (
                        <option key={q} value={q}>
                          {q || "بدون جودة"}
                        </option>
                      ))}
                    </select>
                    <div className="mr-auto flex gap-1">
                      <button className="btn-ghost px-2 py-1" onClick={() => moveServer(i, -1)} title="أعلى">
                        ↑
                      </button>
                      <button className="btn-ghost px-2 py-1" onClick={() => moveServer(i, 1)} title="أسفل">
                        ↓
                      </button>
                      <button
                        className="btn-danger px-2 py-1"
                        onClick={() => setM((p) => ({ ...p, servers: p.servers.filter((_, j) => j !== i) }))}
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                  <textarea
                    dir="ltr"
                    rows={s.type === "url" ? 2 : 5}
                    className="input font-mono text-xs"
                    placeholder={
                      s.type === "url"
                        ? "https://player.example.com/embed/xyz"
                        : s.type === "video"
                          ? "https://cdn.example.com/stream.mp4"
                          : '<iframe src="https://..." allowfullscreen></iframe>'
                    }
                    value={s.content}
                    onChange={(e) => setServer(i, { content: e.target.value })}
                  />
                </div>
              ))}
              <button className="btn-primary" onClick={addServer}>
                + إضافة سيرفر
              </button>
            </>
          )}

          {sub === "coverage" && (
            <>
              <div>
                <label className="label">عنوان التغطية / الخبر</label>
                <input className="input" value={m.coverage.title} onChange={(e) => setCov("title", e.target.value)} />
              </div>
              <div>
                <label className="label">المقالة / التقديم التحليلي</label>
                <RichEditor value={m.coverage.body} onChange={(v) => setCov("body", v)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">التشكيلة المتوقعة — {m.home.name || "المستضيف"} (لاعب في كل سطر)</label>
                  <textarea rows={8} className="input" value={m.coverage.homeLineup} onChange={(e) => setCov("homeLineup", e.target.value)} />
                </div>
                <div>
                  <label className="label">التشكيلة المتوقعة — {m.away.name || "الضيف"} (لاعب في كل سطر)</label>
                  <textarea rows={8} className="input" value={m.coverage.awayLineup} onChange={(e) => setCov("awayLineup", e.target.value)} />
                </div>
              </div>
              <label className="flex items-center gap-2 rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-800">
                <input type="checkbox" checked={m.coverage.published} onChange={(e) => setCov("published", e.target.checked)} />
                نشر التغطية في صفحة المباراة
              </label>
            </>
          )}

          {sub === "standings" && (
            <StandingsEditor competition={m.competition} highlight={[m.home.name, m.away.name]} />
          )}
        </div>

        <div className="flex justify-end gap-2 border-t bg-slate-50 px-4 py-3">
          <button className="btn-ghost" onClick={onClose}>
            إلغاء
          </button>
          <button className="btn-primary" disabled={busy} onClick={submit}>
            {busy ? "جارِ الحفظ…" : "حفظ المباراة"}
          </button>
        </div>
      </div>
    </div>
  );
}
