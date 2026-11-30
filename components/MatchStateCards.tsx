"use client";

import type { CSSProperties } from "react";
import type { Match } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import { CalendarIcon, ClockIcon, PlayIcon, TrophyIcon, TvIcon } from "./Icons";

/**
 * قبل المباراة (القالب الاحترافي) عندما لا تتوفر سيرفرات بعد:
 * مكان انتظار أنيق بنفس ألوان قسم البث التي يضبطها المدير.
 */
export function WaitingCard({ match, style }: { match: Match; style?: Record<string, string> }) {
  const { tz } = useTimezone();
  return (
    <section
      style={style as CSSProperties | undefined}
      className="rounded-2xl bg-[color:var(--pl-bg)] p-4 ring-1 ring-[color:var(--pl-border)] [box-shadow:0_6px_20px_-6px_var(--pl-shadow)] sm:p-6"
    >
      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-[color:var(--pl-title)]">
        <span className="h-5 w-1.5 rounded-full bg-[color:var(--pl-accent)]" />
        البث المباشر
        <span className="mr-auto rounded-full bg-[color:var(--pl-btn-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[color:var(--pl-btn-text)]">بانتظار الانطلاق</span>
      </h2>
      <div className="relative -mx-4 grid aspect-video place-items-center overflow-hidden bg-slate-900 px-4 text-center text-white sm:mx-0 sm:rounded-xl">
        {/* خلفية زخرفية هادئة: ملعب مبسّط */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden>
          <rect x="4" y="4" width="152" height="82" fill="none" stroke="#fff" strokeWidth="1" />
          <line x1="80" y1="4" x2="80" y2="86" stroke="#fff" strokeWidth="1" />
          <circle cx="80" cy="45" r="12" fill="none" stroke="#fff" strokeWidth="1" />
          <rect x="4" y="27" width="18" height="36" fill="none" stroke="#fff" strokeWidth="1" />
          <rect x="138" y="27" width="18" height="36" fill="none" stroke="#fff" strokeWidth="1" />
        </svg>
        <div className="relative">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
            <PlayIcon className="h-7 w-7 opacity-80" />
          </span>
          <p className="text-base font-extrabold sm:text-lg">سيتوفر البث قبل انطلاق المباراة</p>
          <p className="mt-1 text-sm text-white/70">
            الانطلاق{" "}
            <span dir="ltr" className="font-bold text-white">
              {formatTime(match.kickoff, tz)}
            </span>{" "}
            — {formatDate(match.kickoff, tz)}
          </p>
          {match.channel && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
              <TvIcon className="h-3.5 w-3.5" />
              {match.channel}
            </p>
          )}
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-[color:var(--pl-text)]">ستُحدَّث هذه الصفحة بالسيرفرات فور توفرها — أعد تحميل الصفحة قبل الموعد بدقائق.</p>
    </section>
  );
}

/** بعد المباراة (القالب الاحترافي): ملخص النتيجة والمعلومات الأساسية بدل صندوق البث */
export function RecapCard({ match }: { match: Match }) {
  const { tz } = useTimezone();
  const hs = match.homeScore ?? 0;
  const as = match.awayScore ?? 0;
  const result =
    hs === as
      ? `انتهت المباراة بالتعادل ${hs}-${as} بين ${match.home.name} و${match.away.name}.`
      : `فاز ${hs > as ? match.home.name : match.away.name} على ${hs > as ? match.away.name : match.home.name} بنتيجة ${Math.max(hs, as)}-${Math.min(hs, as)}.`;

  const rows = [
    { icon: <TrophyIcon className="h-4 w-4 text-amber-500" />, label: "البطولة", value: match.competition || "—" },
    { icon: <CalendarIcon className="h-4 w-4 text-sky-brand" />, label: "التاريخ", value: formatDate(match.kickoff, tz) },
    { icon: <ClockIcon className="h-4 w-4 text-sky-brand" />, label: "وقت الانطلاق", value: formatTime(match.kickoff, tz), ltr: true },
    { icon: <TvIcon className="h-4 w-4 text-sky-brand" />, label: "القناة الناقلة", value: match.channel || "غير محددة" },
  ];

  return (
    <section className="card">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-800 dark:text-slate-100">
        <span className="h-5 w-1.5 rounded-full bg-sky-brand" />
        ملخص المباراة
        <span className="mr-auto rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-slate-700">انتهت</span>
      </h2>

      {/* النتيجة النهائية مصغّرة */}
      <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
        <div className={`flex min-w-0 items-center gap-2 ${as > hs ? "opacity-60" : ""}`}>
          <TeamLogo name={match.home.name} logo={match.home.logo} size={32} />
          <span className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{match.home.name}</span>
        </div>
        <span className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
          {hs} - {as}
        </span>
        <div className={`flex min-w-0 flex-row-reverse items-center gap-2 ${hs > as ? "opacity-60" : ""}`}>
          <TeamLogo name={match.away.name} logo={match.away.logo} size={32} />
          <span className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{match.away.name}</span>
        </div>
      </div>

      <p className="mb-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{result} البث المباشر غير متاح بعد نهاية المباراة.</p>

      <dl className="grid gap-2 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
            {r.icon}
            <dt className="text-slate-500 dark:text-slate-400">{r.label}:</dt>
            <dd dir={r.ltr ? "ltr" : undefined} className="truncate font-bold text-slate-800 dark:text-slate-100">
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
