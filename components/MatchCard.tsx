"use client";

import Link from "next/link";
import type { Match, MatchStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { formatTime } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import { TrophyIcon, TvIcon } from "./Icons";

export type PublicMatch = Omit<Match, "servers" | "coverage"> & { servers?: unknown; coverage?: unknown };

export function StatusBadge({ status, large = false }: { status: MatchStatus; large?: boolean }) {
  const cls =
    status === "live"
      ? "bg-maroon text-white"
      : status === "finished"
        ? "bg-slate-700 text-white"
        : "bg-white text-slate-600 ring-1 ring-slate-300";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-bold ${cls} ${
        large ? "px-4 py-1.5 text-sm" : "px-3 py-1 text-[11px] sm:text-xs"
      }`}
    >
      {status === "live" && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-300 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-200" />
        </span>
      )}
      {STATUS_LABELS[status]}
    </span>
  );
}

export function ScoreOrTime({ match, large = false }: { match: PublicMatch; large?: boolean }) {
  const { tz } = useTimezone();
  const showScore = match.status !== "upcoming";
  const size = large ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl";
  if (showScore) {
    return (
      <div className={`flex items-center gap-2 font-black tabular-nums text-slate-800 ${size}`}>
        <span>{match.homeScore ?? 0}</span>
        <span className="text-slate-400">-</span>
        <span>{match.awayScore ?? 0}</span>
      </div>
    );
  }
  return (
    <div dir="ltr" className={`font-black tabular-nums text-sky-dark ${large ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>
      {formatTime(match.kickoff, tz)}
    </div>
  );
}

export default function MatchCard({ match }: { match: PublicMatch }) {
  const { tz } = useTimezone();
  return (
    <Link
      href={`/match/${match.id}`}
      className="group block overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-sky-brand/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-brand"
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-4 sm:px-6 sm:py-5">
        {/* الفريق المستضيف (يمين) */}
        <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:text-right">
          <TeamLogo name={match.home.name} logo={match.home.logo} />
          <span className="line-clamp-2 text-sm font-bold text-slate-800 sm:text-base">{match.home.name}</span>
        </div>

        {/* المنتصف */}
        <div className="flex min-w-[96px] flex-col items-center gap-2 sm:min-w-[130px]">
          <ScoreOrTime match={match} />
          <StatusBadge status={match.status} />
          {match.status !== "upcoming" && (
            <span dir="ltr" className="text-[11px] text-slate-500">
              {formatTime(match.kickoff, tz)}
            </span>
          )}
        </div>

        {/* الفريق الضيف (يسار) */}
        <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row-reverse sm:text-left">
          <TeamLogo name={match.away.name} logo={match.away.logo} />
          <span className="line-clamp-2 text-sm font-bold text-slate-800 sm:text-base">{match.away.name}</span>
        </div>
      </div>

      {/* شريط المعلومات */}
      <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 border-t border-slate-200 bg-white/70 text-xs text-slate-600 sm:text-sm">
        <div className="flex min-w-0 items-center gap-1.5 px-3 py-2">
          <TvIcon className="h-4 w-4 shrink-0 text-sky-brand" />
          <span className="truncate">{match.channel || "غير محددة"}</span>
        </div>
        <div className="flex min-w-0 items-center justify-end gap-1.5 px-3 py-2">
          <span className="truncate">{[match.country, match.competition].filter(Boolean).join(" - ") || "—"}</span>
          <TrophyIcon className="h-4 w-4 shrink-0 text-amber-500" />
        </div>
      </div>
    </Link>
  );
}
