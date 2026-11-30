"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Match } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
import { StatusBadge } from "./MatchCard";
import { matchColors } from "@/lib/teamColors";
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

  const colors = matchColors(match.home.name, match.away.name);
  // الصفحة RTL: المستضيف على اليمين → التدرج يبدأ من اليمين بلون المستضيف وينتهي يساراً بلون الضيف
  const heroBg = `linear-gradient(255deg, ${colors.home} 0%, ${colors.home} 22%, ${colors.away} 78%, ${colors.away} 100%)`;

  const Team = ({ name, logo }: { name: string; logo: string }) => (
    <div className="flex min-w-0 flex-col items-center gap-3 text-center">
      {/* قرص فاتح خلف الشعار حتى يبقى واضحاً فوق أي لون */}
      <span className="grid h-[84px] w-[84px] place-items-center rounded-full bg-white/90 shadow-lg ring-4 ring-white/25 sm:h-[104px] sm:w-[104px]">
        <TeamLogo name={name} logo={logo} size={64} />
      </span>
      <span className="line-clamp-2 text-base font-extrabold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] sm:text-xl">{name}</span>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="relative isolate" style={{ backgroundImage: heroBg }}>
        {/* طبقة تعتيم ناعمة تضمن تبايناً كافياً للنص الأبيض مهما كانت ألوان الفريقين */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/30 via-black/40 to-black/55" aria-hidden />
        <div
          className="absolute inset-0 -z-10 opacity-60 [background:radial-gradient(ellipse_at_center,rgb(0_0_0/0.35),transparent_65%)]"
          aria-hidden
        />
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-7 sm:px-8 sm:py-9">
          <Team name={match.home.name} logo={match.home.logo} />
          <div className="flex flex-col items-center gap-3">
            {match.status === "upcoming" ? (
              <div dir="ltr" className="text-3xl font-black tabular-nums text-white [text-shadow:0_2px_6px_rgb(0_0_0/0.6)] sm:text-4xl">
                {formatTime(match.kickoff, tz)}
              </div>
            ) : (
              // نفس ترتيب الأعمدة: نتيجة المستضيف يميناً تحت شعاره
              <div className="flex items-center gap-2 rounded-2xl bg-black/35 px-4 py-1.5 text-4xl font-black tabular-nums text-white ring-1 ring-white/20 backdrop-blur-sm sm:text-5xl">
                <span>{match.homeScore ?? 0}</span>
                <span className="text-white/60">-</span>
                <span>{match.awayScore ?? 0}</span>
              </div>
            )}
            <StatusBadge status={match.status} large />
            {countdown && (
              <span dir="ltr" className="rounded-lg bg-white/90 px-3 py-1 font-mono text-sm font-bold text-slate-800 shadow">
                {countdown}
              </span>
            )}
          </div>
          <Team name={match.away.name} logo={match.away.logo} />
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
