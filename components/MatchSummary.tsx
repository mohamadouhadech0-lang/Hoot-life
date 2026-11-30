"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Match } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/time";
import { matchColors } from "@/lib/teamColors";
import { useTimezone } from "./TimezoneProvider";
import TeamLogo from "./TeamLogo";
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

function Team({ name, logo }: { name: string; logo: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 text-center">
      {/* قرص فاتح خلف الشعار حتى يبقى واضحاً فوق أي لون */}
      <span className="grid h-[84px] w-[84px] place-items-center rounded-full bg-white/90 shadow-lg ring-4 ring-white/20 sm:h-[104px] sm:w-[104px]">
        <TeamLogo name={name} logo={logo} size={64} />
      </span>
      <span className="line-clamp-2 text-base font-extrabold [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] sm:text-xl">{name}</span>
    </div>
  );
}

/** شارة الحالة بأسلوب متناسق مع الخلفية */
function HeroStatus({ status }: { status: Match["status"] }) {
  const cls =
    status === "live"
      ? "bg-red-600 text-white ring-red-300/40"
      : status === "finished"
        ? "bg-black/40 text-white ring-white/20"
        : "bg-white text-slate-800 ring-white/40";
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold shadow ring-1 ${cls}`}>
      {status === "live" && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-200 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
      )}
      {STATUS_LABELS[status]}
    </span>
  );
}

function Info({ label, icon, text, ltr }: { label: string; icon: ReactNode; text: string; ltr?: boolean }) {
  return (
    <div className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 py-2.5 text-center ring-1 ring-white/15 backdrop-blur-sm">
      <span className="shrink-0 opacity-90" aria-hidden>
        {icon}
      </span>
      <dt className="sr-only">{label}</dt>
      <dd dir={ltr ? "ltr" : undefined} className="truncate font-bold">
        {text}
      </dd>
    </div>
  );
}

/**
 * القسم العلوي الموحّد لصفحة المباراة: الهيدر + الفريقان والنتيجة والحالة + صفوف التفاصيل
 * على خلفية واحدة ممتدة من ألوان الفريقين، بلا فواصل أو حدود بين الأجزاء.
 */
export default function MatchSummary({ match, header }: { match: Match; header?: ReactNode }) {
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

  return (
    <section
      className="relative isolate overflow-hidden rounded-b-[28px] text-white shadow-lg sm:rounded-b-[40px]"
      style={{ backgroundImage: heroBg }}
    >
      {/* طبقات تعتيم ناعمة تضمن تبايناً كافياً للنص الأبيض مهما كانت ألوان الفريقين */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/35 to-black/60" aria-hidden />
      <div className="absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_50%_55%,rgb(0_0_0/0.28),transparent_60%)]" aria-hidden />

      {header}

      <div className="mx-auto max-w-4xl px-3 pb-5 pt-3 sm:pb-7 sm:pt-5">
        <h1 className="sr-only">
          {match.home.name} × {match.away.name}
        </h1>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:px-6">
          <Team name={match.home.name} logo={match.home.logo} />
          <div className="flex flex-col items-center gap-3">
            {match.status === "upcoming" ? (
              <div dir="ltr" className="text-3xl font-black tabular-nums [text-shadow:0_2px_6px_rgb(0_0_0/0.55)] sm:text-4xl">
                {formatTime(match.kickoff, tz)}
              </div>
            ) : (
              // نفس ترتيب الأعمدة: نتيجة المستضيف يميناً تحت شعاره
              <div className="flex items-center gap-2 rounded-2xl bg-black/30 px-4 py-1.5 text-4xl font-black tabular-nums ring-1 ring-white/15 backdrop-blur-sm sm:text-5xl">
                <span>{match.homeScore ?? 0}</span>
                <span className="text-white/60">-</span>
                <span>{match.awayScore ?? 0}</span>
              </div>
            )}
            <HeroStatus status={match.status} />
            {countdown && (
              <span dir="ltr" className="rounded-lg bg-white/15 px-3 py-1 font-mono text-sm font-bold ring-1 ring-white/25 backdrop-blur-sm">
                {countdown}
              </span>
            )}
          </div>
          <Team name={match.away.name} logo={match.away.logo} />
        </div>

        {/* صفوف التفاصيل: شرائح شفافة على نفس الخلفية */}
        <dl className="mt-6 grid grid-cols-2 gap-2 text-xs sm:mt-8 sm:grid-cols-4 sm:text-sm">
          <Info label="التاريخ" icon={<CalendarIcon className="h-4 w-4" />} text={formatDate(match.kickoff, tz)} />
          <Info label="الوقت" icon={<ClockIcon className="h-4 w-4" />} text={formatTime(match.kickoff, tz)} ltr />
          <Info label="البطولة" icon={<TrophyIcon className="h-4 w-4 text-amber-300" />} text={match.competition || "—"} />
          <Info label="القناة الناقلة" icon={<TvIcon className="h-4 w-4" />} text={match.channel || "غير محددة"} />
        </dl>
      </div>
    </section>
  );
}
