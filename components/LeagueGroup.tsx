"use client";

import { useState } from "react";
import Link from "next/link";
import { formatTime } from "@/lib/time";
import type { UiTemplate } from "@/lib/ui";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import type { PublicMatch } from "./MatchCard";
import { TrophyIcon, TvIcon } from "./Icons";

function LeagueLogo({ logo, name, onBar }: { logo?: string; name: string; onBar: boolean }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt={name}
        width={32}
        height={32}
        loading="lazy"
        onError={() => setFailed(true)}
        // بلا صندوق أبيض: multiply يجعل الخلفية البيضاء المدمجة في الصورة تأخذ لون الشريط.
        // في الوضع الداكن نلغي multiply (كان سيُعتم الشعار) ونضيف توهجاً خفيفاً حتى تظهر الشعارات الداكنة.
        className="h-8 w-8 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal dark:[filter:drop-shadow(0_0_1.5px_rgb(255_255_255/0.55))]"
      />
    );
  }
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center">
      <TrophyIcon className={`h-5 w-5 ${onBar ? "text-white" : "text-amber-500"}`} />
    </span>
  );
}

function Center({ m }: { m: PublicMatch }) {
  const { tz } = useTimezone();
  if (m.status === "upcoming") {
    return (
      <span dir="ltr" className="rounded-lg bg-sky-brand/10 px-2.5 py-1 text-sm font-black tabular-nums text-sky-dark sm:text-base dark:bg-sky-brand/15 dark:text-sky-brand">
        {formatTime(m.kickoff, tz)}
      </span>
    );
  }
  const live = m.status === "live";
  return (
    <>
      <span dir="ltr" className={`text-lg font-black tabular-nums sm:text-xl ${live ? "text-red-600 dark:text-red-400" : "text-slate-800 dark:text-slate-100"}`}>
        {m.homeScore ?? 0} - {m.awayScore ?? 0}
      </span>
      {live ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          {m.minute ? <span dir="ltr">{m.minute}&apos;</span> : "مباشر"}
        </span>
      ) : (
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">انتهت</span>
      )}
    </>
  );
}

function Row({ m, pro }: { m: PublicMatch; pro: boolean }) {
  const live = m.status === "live";
  return (
    <li className={pro && live ? "relative bg-red-50/70 dark:bg-red-500/[0.07]" : undefined}>
      {/* شريط جانبي للمباريات المباشرة في القالب الاحترافي */}
      {pro && live && <span className="absolute inset-y-0 right-0 w-1 bg-red-500" aria-hidden />}
      <Link
        href={`/match/${m.id}`}
        className="block px-3 py-2.5 transition hover:bg-sky-brand/5 focus:outline-none focus-visible:bg-sky-brand/10 sm:px-4 dark:hover:bg-white/[0.04]"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* الفريق المستضيف (يمين) */}
          <div className="flex min-w-0 items-center gap-2">
            <TeamLogo name={m.home.name} logo={m.home.logo} size={28} />
            <span className="line-clamp-2 text-[13px] font-bold leading-5 text-slate-800 sm:text-sm dark:text-slate-100">{m.home.name}</span>
          </div>

          {/* الوقت / النتيجة */}
          <div className="flex min-w-[72px] flex-col items-center gap-0.5 sm:min-w-[96px]">
            <Center m={m} />
          </div>

          {/* الفريق الضيف (يسار) */}
          <div className="flex min-w-0 flex-row-reverse items-center gap-2 text-left">
            <TeamLogo name={m.away.name} logo={m.away.logo} size={28} />
            <span className="line-clamp-2 text-[13px] font-bold leading-5 text-slate-800 sm:text-sm dark:text-slate-100">{m.away.name}</span>
          </div>
        </div>
        {m.channel && (
          <div className="mt-1 flex items-center justify-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <TvIcon className="h-3.5 w-3.5 shrink-0 text-sky-brand" />
            <span className="truncate">{m.channel}</span>
          </div>
        )}
      </Link>
    </li>
  );
}

export default function LeagueGroup({
  name,
  country,
  logo,
  matches,
  template = "pro",
}: {
  name: string;
  country: string;
  logo?: string;
  matches: PublicMatch[];
  template?: UiTemplate;
}) {
  const live = matches.filter((m) => m.status === "live").length;
  const pro = template === "pro";
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      {pro ? (
        // القالب الاحترافي: رأس نظيف بشريط لوني جانبي بدل الشريط المتدرج الكامل
        <header className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50/80 px-3 py-2 sm:px-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-sky-brand to-violet-brand" aria-hidden />
          <LeagueLogo logo={logo} name={name} onBar={false} />
          <h2 className="min-w-0 flex-1 truncate text-sm font-extrabold text-slate-800 sm:text-base dark:text-slate-100">
            {name}
            {country && <span className="mr-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">· {country}</span>}
          </h2>
          {live > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              {live} مباشر
            </span>
          )}
          <span className="shrink-0 rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {matches.length}
          </span>
        </header>
      ) : (
        <header className="flex items-center gap-2.5 bg-gradient-to-l from-sky-brand to-violet-brand px-3 py-2 text-white sm:px-4">
          <LeagueLogo logo={logo} name={name} onBar />
          <h2 className="min-w-0 flex-1 truncate text-sm font-extrabold sm:text-base">
            {name}
            {country && <span className="mr-1.5 text-xs font-medium opacity-80">· {country}</span>}
          </h2>
          {live > 0 && <span className="shrink-0 rounded-full bg-maroon px-2 py-0.5 text-[10px] font-bold">{live} مباشر</span>}
          <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">{matches.length}</span>
        </header>
      )}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {matches.map((m) => (
          <Row key={m.id} m={m} pro={pro} />
        ))}
      </ul>
    </section>
  );
}
