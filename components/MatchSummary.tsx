"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Match } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import { ScoreOrTime, StatusBadge } from "./MatchCard";
import { CalendarIcon, ClockIcon, TrophyIcon, TvIcon } from "./Icons";

function useCountdown(iso: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(new Date(iso).getTime() - Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [iso]);
  return left;
}

export default function MatchSummary({ match }: { match: Match }) {
  const { tz } = useTimezone();
  const router = useRouter();
  const left = useCountdown(match.kickoff);

  // تحديث النتيجة كل دقيقة أثناء المباراة
  useEffect(() => {
    if (match.status !== "live") return;
    const t = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(t);
  }, [match.status, router]);

  let countdown = "";
  if (match.status === "upcoming" && left !== null && left > 0) {
    const s = Math.floor(left / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    countdown = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-slate-100 shadow-sm ring-1 ring-slate-200">
      <div className="bg-gradient-to-l from-sky-brand to-sky-dark px-4 py-2 text-center text-sm font-bold text-white">
        {[match.country, match.competition].filter(Boolean).join(" - ")}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <TeamLogo name={match.home.name} logo={match.home.logo} size={80} />
          <span className="text-base font-extrabold sm:text-xl">{match.home.name}</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <ScoreOrTime match={match} large />
          <StatusBadge status={match.status} large />
          {countdown && (
            <span dir="ltr" className="rounded-lg bg-white px-3 py-1 font-mono text-sm font-bold text-slate-700 ring-1 ring-slate-200">
              {countdown}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center gap-3 text-center">
          <TeamLogo name={match.away.name} logo={match.away.logo} size={80} />
          <span className="text-base font-extrabold sm:text-xl">{match.away.name}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-slate-200 bg-slate-200 text-xs text-slate-600 sm:grid-cols-4 sm:text-sm">
        <Info icon={<CalendarIcon className="h-4 w-4 text-sky-brand" />} text={formatDate(match.kickoff, tz)} />
        <Info icon={<ClockIcon className="h-4 w-4 text-sky-brand" />} text={formatTime(match.kickoff, tz)} ltr />
        <Info icon={<TvIcon className="h-4 w-4 text-sky-brand" />} text={match.channel || "غير محددة"} />
        <Info icon={<TrophyIcon className="h-4 w-4 text-amber-500" />} text={match.competition || "—"} />
      </div>
    </section>
  );
}

function Info({ icon, text, ltr }: { icon: React.ReactNode; text: string; ltr?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-1.5 bg-white/80 px-2 py-2.5 text-center">
      {icon}
      <span dir={ltr ? "ltr" : undefined} className="truncate">
        {text}
      </span>
    </div>
  );
}
