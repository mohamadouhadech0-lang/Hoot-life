"use client";

import { useState } from "react";
import Link from "next/link";
import { formatTime } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import type { PublicMatch } from "./MatchCard";
import { TrophyIcon, TvIcon } from "./Icons";

function LeagueLogo({ logo, name }: { logo?: string; name: string }) {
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
        // No white box: the logo sits directly on the league bar. multiply makes a baked-in white background take the bar's color.
        className="h-8 w-8 shrink-0 object-contain mix-blend-multiply"
      />
    );
  }
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center">
      <TrophyIcon className="h-5 w-5 text-white" />
    </span>
  );
}

function Center({ m }: { m: PublicMatch }) {
  const { tz } = useTimezone();
  if (m.status === "upcoming") {
    return (
      <span dir="ltr" className="rounded-lg bg-sky-brand/10 px-2.5 py-1 text-sm font-black tabular-nums text-sky-dark sm:text-base">
        {formatTime(m.kickoff, tz)}
      </span>
    );
  }
  const live = m.status === "live";
  return (
    <>
      <span dir="ltr" className={`text-lg font-black tabular-nums sm:text-xl ${live ? "text-maroon" : "text-slate-800"}`}>
        {m.homeScore ?? 0} - {m.awayScore ?? 0}
      </span>
      {live ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-2 py-0.5 text-[10px] font-bold text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-200" />
          {m.minute ? <span dir="ltr">{m.minute}&apos;</span> : "مباشر"}
        </span>
      ) : (
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">انتهت</span>
      )}
    </>
  );
}

function Row({ m }: { m: PublicMatch }) {
  return (
    <li>
      <Link
        href={`/match/${m.id}`}
        className="block px-3 py-2.5 transition hover:bg-sky-brand/5 focus:outline-none focus-visible:bg-sky-brand/10 sm:px-4"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* الفريق المستضيف (يمين) */}
          <div className="flex min-w-0 items-center gap-2">
            <TeamLogo name={m.home.name} logo={m.home.logo} size={28} />
            <span className="line-clamp-2 text-[13px] font-bold leading-5 text-slate-800 sm:text-sm">{m.home.name}</span>
          </div>

          {/* الوقت / النتيجة */}
          <div className="flex min-w-[72px] flex-col items-center gap-0.5 sm:min-w-[96px]">
            <Center m={m} />
          </div>

          {/* الفريق الضيف (يسار) */}
          <div className="flex min-w-0 flex-row-reverse items-center gap-2 text-left">
            <TeamLogo name={m.away.name} logo={m.away.logo} size={28} />
            <span className="line-clamp-2 text-[13px] font-bold leading-5 text-slate-800 sm:text-sm">{m.away.name}</span>
          </div>
        </div>
        {m.channel && (
          <div className="mt-1 flex items-center justify-center gap-1 text-[11px] text-slate-500">
            <TvIcon className="h-3.5 w-3.5 shrink-0 text-sky-brand" />
            <span className="truncate">{m.channel}</span>
          </div>
        )}
      </Link>
    </li>
  );
}

export default function LeagueGroup({ name, country, logo, matches }: { name: string; country: string; logo?: string; matches: PublicMatch[] }) {
  const live = matches.filter((m) => m.status === "live").length;
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <header className="flex items-center gap-2.5 bg-gradient-to-l from-sky-brand to-violet-brand px-3 py-2 text-white sm:px-4">
        <LeagueLogo logo={logo} name={name} />
        <h2 className="min-w-0 flex-1 truncate text-sm font-extrabold sm:text-base">
          {name}
          {country && <span className="mr-1.5 text-xs font-medium opacity-80">· {country}</span>}
        </h2>
        {live > 0 && <span className="shrink-0 rounded-full bg-maroon px-2 py-0.5 text-[10px] font-bold">{live} مباشر</span>}
        <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">{matches.length}</span>
      </header>
      <ul className="divide-y divide-slate-100">
        {matches.map((m) => (
          <Row key={m.id} m={m} />
        ))}
      </ul>
    </section>
  );
}
