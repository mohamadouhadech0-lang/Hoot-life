"use client";

import { useState } from "react";
import Link from "next/link";
import type { Match, StandingRow } from "@/lib/types";
import { points, sortStandings } from "@/lib/types";
import { formatDate } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";

export interface NewsItem {
  matchId: string;
  title: string;
  excerpt: string;
  updatedAt?: string;
  teams: string;
}

type Tab = "lineup" | "standings" | "news";

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "lineup", label: "التشكيلة", icon: "👥" },
  { key: "standings", label: "الترتيب", icon: "📊" },
  { key: "news", label: "الأخبار", icon: "📰" },
];

const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">{text}</p>;
}

function LineupTab({ match }: { match: Match }) {
  const cov = match.coverage;
  const home = cov.published ? lines(cov.homeLineup) : [];
  const away = cov.published ? lines(cov.awayLineup) : [];
  if (!home.length && !away.length) return <Empty text="لم تُعلن التشكيلة المتوقعة لهذه المباراة بعد." />;

  const Col = ({ team, logo, list, accent }: { team: string; logo: string; list: string[]; accent: string }) => (
    <div className="overflow-hidden rounded-xl ring-1 ring-slate-200">
      <div className={`flex items-center gap-2 px-3 py-2.5 text-white ${accent}`}>
        <TeamLogo name={team} logo={logo} size={28} />
        <span className="truncate font-extrabold">{team}</span>
        <span className="mr-auto text-xs opacity-80">{list.length} لاعب</span>
      </div>
      {list.length ? (
        <ol className="divide-y divide-slate-100 bg-white">
          {list.map((p, i) => (
            <li key={i} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                {i + 1}
              </span>
              <span className="truncate">{p}</span>
              {i === 0 && <span className="mr-auto rounded bg-amber-100 px-1.5 text-[10px] font-bold text-amber-700">حارس</span>}
            </li>
          ))}
        </ol>
      ) : (
        <p className="bg-white p-4 text-center text-sm text-slate-400">لم تُعلن بعد</p>
      )}
    </div>
  );

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Col team={match.home.name} logo={match.home.logo} list={home} accent="bg-sky-brand" />
      <Col team={match.away.name} logo={match.away.logo} list={away} accent="bg-violet-brand" />
    </div>
  );
}

function StandingsTab({ match, rows }: { match: Match; rows: StandingRow[] }) {
  if (!rows.length) return <Empty text={`لا يتوفر جدول ترتيب لبطولة «${match.competition || "غير محددة"}» حالياً.`} />;
  const sorted = sortStandings(rows);
  const isTeam = (t: string) => t === match.home.name || t === match.away.name;
  return (
    <div>
      <p className="mb-2 text-sm font-bold text-slate-600">{match.competition}</p>
      {/* التمرير الأفقي على الشاشات الصغيرة */}
      <div className="-mx-4 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 text-xs text-slate-500">
              <th className="sticky right-0 bg-slate-100 px-2 py-2 text-right font-bold">#</th>
              <th className="px-2 py-2 text-right font-bold">الفريق</th>
              <th className="px-2 py-2 font-bold" title="لعب">ل</th>
              <th className="px-2 py-2 font-bold" title="فوز">ف</th>
              <th className="px-2 py-2 font-bold" title="تعادل">ت</th>
              <th className="px-2 py-2 font-bold" title="خسارة">خ</th>
              <th className="px-2 py-2 font-bold" title="الأهداف">له:عليه</th>
              <th className="px-2 py-2 font-bold" title="فارق الأهداف">±</th>
              <th className="px-2 py-2 font-bold" title="النقاط">نقاط</th>
            </tr>
          </thead>
          <tbody className="text-center tabular-nums">
            {sorted.map((r, i) => {
              const hl = isTeam(r.team);
              const gd = r.gf - r.ga;
              return (
                <tr key={r.team} className={`border-b border-slate-100 ${hl ? "bg-sky-50 font-bold text-sky-900" : ""}`}>
                  <td className={`sticky right-0 px-2 py-2 text-right ${hl ? "bg-sky-50" : "bg-white"}`}>
                    <span
                      className={`inline-grid h-6 w-6 place-items-center rounded-full text-xs ${
                        i < 4 ? "bg-emerald-100 text-emerald-700" : i >= sorted.length - 2 && sorted.length > 6 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <span className="flex items-center gap-2">
                      <TeamLogo name={r.team} size={20} />
                      <span className="whitespace-nowrap">{r.team}</span>
                    </span>
                  </td>
                  <td className="px-2 py-2">{r.played}</td>
                  <td className="px-2 py-2">{r.won}</td>
                  <td className="px-2 py-2">{r.drawn}</td>
                  <td className="px-2 py-2">{r.lost}</td>
                  <td className="px-2 py-2" dir="ltr">
                    {r.gf}:{r.ga}
                  </td>
                  <td className={`px-2 py-2 ${gd > 0 ? "text-emerald-600" : gd < 0 ? "text-red-600" : ""}`} dir="ltr">
                    {gd > 0 ? `+${gd}` : gd}
                  </td>
                  <td className="px-2 py-2 font-black">{points(r)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> المراكز المؤهلة
        </span>
        {sorted.length > 6 && (
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> مراكز الهبوط
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-300" /> فريقا المباراة
        </span>
      </div>
    </div>
  );
}

function NewsTab({ match, related }: { match: Match; related: NewsItem[] }) {
  const { tz } = useTimezone();
  const cov = match.coverage;
  const hasMain = cov.published && (cov.title || cov.body);
  if (!hasMain && !related.length) return <Empty text="لم تُنشر أخبار أو تغطية لهذه المباراة بعد." />;
  return (
    <div className="space-y-6">
      {hasMain && (
        <article>
          <span className="mb-2 inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
            التغطية قبل المباراة
          </span>
          {cov.title && <h3 className="mb-1 text-lg font-black leading-8 text-slate-800 sm:text-2xl">{cov.title}</h3>}
          {cov.updatedAt && <p className="mb-3 text-xs text-slate-400">{formatDate(cov.updatedAt, tz)}</p>}
          {/* المحتوى يكتبه المدير فقط من لوحة التحكم */}
          <div className="article break-words" dangerouslySetInnerHTML={{ __html: cov.body }} />
        </article>
      )}
      {related.length > 0 && (
        <div>
          <h4 className="mb-3 font-extrabold text-slate-800">أخبار أخرى من {match.competition}</h4>
          <ul className="grid gap-3 sm:grid-cols-2">
            {related.map((n) => (
              <li key={n.matchId}>
                <Link
                  href={`/match/${n.matchId}`}
                  className="block h-full rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 transition hover:bg-white hover:ring-sky-brand/50"
                >
                  <span className="text-[11px] font-bold text-sky-dark">{n.teams}</span>
                  <p className="mt-1 line-clamp-2 font-bold text-slate-800">{n.title}</p>
                  {n.excerpt && <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-500">{n.excerpt}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function MatchTabs({ match, standings, related }: { match: Match; standings: StandingRow[]; related: NewsItem[] }) {
  // الافتراضي: الأخبار إن وُجدت تغطية، وإلا التشكيلة
  const [tab, setTab] = useState<Tab>(match.coverage.published && match.coverage.body ? "news" : "lineup");

  const counts: Record<Tab, number> = {
    lineup: match.coverage.published ? lines(match.coverage.homeLineup).length + lines(match.coverage.awayLineup).length : 0,
    standings: standings.length,
    news: (match.coverage.published && (match.coverage.title || match.coverage.body) ? 1 : 0) + related.length,
  };

  return (
    <section className="card">
      <div role="tablist" aria-label="معلومات المباراة" className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`panel-${t.key}`}
              onClick={() => setTab(t.key)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-bold transition ${
                on ? "bg-white text-sky-dark shadow" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span aria-hidden>{t.icon}</span>
              {t.label}
              {counts[t.key] === 0 && <span className="h-1.5 w-1.5 rounded-full bg-slate-300" title="لا توجد بيانات" />}
            </button>
          );
        })}
      </div>
      <div id={`panel-${tab}`} role="tabpanel">
        {tab === "lineup" && <LineupTab match={match} />}
        {tab === "standings" && <StandingsTab match={match} rows={standings} />}
        {tab === "news" && <NewsTab match={match} related={related} />}
      </div>
    </section>
  );
}
