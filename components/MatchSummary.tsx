"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Match } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import type { HeroStyle, UiTemplate } from "@/lib/ui";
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

const pad = (n: number) => String(n).padStart(2, "0");

function splitTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

function Team({
  name,
  logo,
  dim = false,
  winner = false,
  bare = false,
}: {
  name: string;
  logo: string;
  dim?: boolean;
  winner?: boolean;
  bare?: boolean;
}) {
  if (bare) {
    // قبل المباراة: شعار أصغر مباشرة على التدرج اللوني بلا دائرة بيضاء، مع ظل ناعم يفصله عن الخلفية
    return (
      <div className="flex min-w-0 flex-col items-center gap-2 text-center">
        <span className="grid h-14 w-14 place-items-center sm:h-[72px] sm:w-[72px] [&>*]:!h-full [&>*]:!w-full [&>*]:object-contain [&>*]:[filter:drop-shadow(0_2px_6px_rgb(0_0_0/0.45))]">
          <TeamLogo name={name} logo={logo} size={72} />
        </span>
        <span className="line-clamp-2 text-sm font-extrabold [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] sm:text-lg">{name}</span>
      </div>
    );
  }
  return (
    <div className={`flex min-w-0 flex-col items-center gap-3 text-center transition ${dim ? "opacity-70" : ""}`}>
      {/* قرص فاتح خلف الشعار حتى يبقى واضحاً فوق أي لون */}
      <span
        className={`relative grid h-[84px] w-[84px] place-items-center rounded-full bg-white/90 shadow-lg ring-4 sm:h-[104px] sm:w-[104px] ${
          winner ? "ring-amber-300/80" : "ring-white/20"
        }`}
      >
        <TeamLogo name={name} logo={logo} size={64} />
        {winner && (
          <span className="absolute -top-1 left-0 grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-sm shadow" title="الفائز" aria-label="الفائز">
            🏆
          </span>
        )}
      </span>
      <span className="line-clamp-2 text-base font-extrabold [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] sm:text-xl">{name}</span>
    </div>
  );
}

/** شارة الحالة بأسلوب متناسق مع الخلفية */
function HeroStatus({ status, minute }: { status: Match["status"]; minute?: number | null }) {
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
      {status === "live" ? "مباشر" : STATUS_LABELS[status]}
      {status === "live" && minute ? (
        <span dir="ltr" className="rounded bg-white/20 px-1.5 text-xs">
          {minute}&apos;
        </span>
      ) : null}
    </span>
  );
}

/** العد التنازلي في منتصف البطاقة (بدل شارة «لم تبدأ بعد») — مثل 19:42:09، مع الأيام إن تجاوز 24 ساعة */
function Countdown({ ms }: { ms: number }) {
  const t = splitTime(ms);
  return (
    <div className="flex flex-col items-center gap-1" role="timer" aria-label="الوقت المتبقي على انطلاق المباراة">
      <span className="text-[10px] font-bold text-white/75 sm:text-[11px]">تنطلق بعد</span>
      <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/35 px-3 py-1 shadow ring-1 ring-white/20 backdrop-blur-sm">
        {t.d > 0 && <span className="text-xs font-bold text-white/85 sm:text-sm">{t.d} يوم</span>}
        <span dir="ltr" className="font-mono text-lg font-black tabular-nums tracking-wider sm:text-xl">
          {pad(t.h)}:{pad(t.m)}:{pad(t.s)}
        </span>
      </span>
    </div>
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
 * على خلفية واحدة ممتدة (ألوان الفريقين أو ألوان الهوية)، ويتكيّف مع حالة المباراة في القالب الاحترافي.
 */
export default function MatchSummary({
  match,
  header,
  template = "pro",
  heroStyle = "teams",
  showCountdown = true,
}: {
  match: Match;
  header?: ReactNode;
  template?: UiTemplate;
  heroStyle?: HeroStyle;
  showCountdown?: boolean;
}) {
  const { tz } = useTimezone();
  const router = useRouter();
  const left = useCountdown(match.kickoff);
  const pro = template === "pro";

  // تحديث النتيجة كل دقيقة أثناء المباراة
  useEffect(() => {
    if (match.status !== "live") return;
    const t = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(t);
  }, [match.status, router]);

  const upcoming = match.status === "upcoming";
  const finished = match.status === "finished";
  const hasCountdown = upcoming && showCountdown && left !== null && left > 0;

  // الفائز (للحالة المنتهية في القالب الاحترافي)
  const hs = match.homeScore ?? 0;
  const as = match.awayScore ?? 0;
  const winner = pro && finished ? (hs > as ? "home" : as > hs ? "away" : "draw") : null;

  let heroBg: string;
  if (heroStyle === "brand") {
    heroBg = "linear-gradient(255deg, rgb(var(--c-primary)) 0%, rgb(var(--c-accent)) 100%)";
  } else {
    const colors = matchColors(match.home.name, match.away.name);
    // الصفحة RTL: المستضيف على اليمين → التدرج يبدأ من اليمين بلون المستضيف وينتهي يساراً بلون الضيف
    heroBg = `linear-gradient(255deg, ${colors.home} 0%, ${colors.home} 22%, ${colors.away} 78%, ${colors.away} 100%)`;
  }


  return (
    <section
      className="relative isolate overflow-hidden rounded-b-[28px] text-white shadow-lg sm:rounded-b-[40px]"
      style={{ backgroundImage: heroBg }}
    >
      {/* طبقات تعتيم ناعمة تضمن تبايناً كافياً للنص الأبيض مهما كانت الألوان (أعمق قليلاً في الوضع الداكن) */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/35 to-black/60 dark:from-black/55 dark:via-black/45 dark:to-black/70" aria-hidden />
      <div className="absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_50%_55%,rgb(0_0_0/0.28),transparent_60%)]" aria-hidden />

      {header}

      <div className="mx-auto max-w-4xl px-3 pb-5 pt-3 sm:pb-7 sm:pt-5">
        <h1 className="sr-only">
          {match.home.name} × {match.away.name}
        </h1>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:px-6">
          <Team name={match.home.name} logo={match.home.logo} dim={winner === "away"} winner={winner === "home"} bare={upcoming} />
          <div className="flex flex-col items-center gap-2.5 sm:gap-3">
            {pro && upcoming && <span className="text-[11px] font-bold text-white/75 sm:text-xs">موعد الانطلاق</span>}
            {pro && finished && <span className="text-[11px] font-bold text-white/80 sm:text-xs">النتيجة النهائية</span>}
            {upcoming ? (
              <div dir="ltr" className="text-2xl font-black tabular-nums [text-shadow:0_2px_6px_rgb(0_0_0/0.55)] sm:text-3xl">
                {formatTime(match.kickoff, tz)}
              </div>
            ) : (
              // نفس ترتيب الأعمدة: نتيجة المستضيف يميناً تحت شعاره
              <div
                className={`flex items-center gap-2 rounded-2xl px-4 py-1.5 text-4xl font-black tabular-nums ring-1 backdrop-blur-sm sm:text-6xl ${
                  pro && match.status === "live" ? "bg-red-600/30 ring-red-300/40" : "bg-black/30 ring-white/15"
                }`}
              >
                <span>{hs}</span>
                <span className="text-white/60">-</span>
                <span>{as}</span>
              </div>
            )}
            {/* قبل المباراة: لا شارة «لم تبدأ بعد» — العد التنازلي وحده يوضح الوقت المتبقي */}
            {!upcoming && <HeroStatus status={match.status} minute={pro ? match.minute : null} />}
            {winner === "draw" && <span className="text-xs font-bold text-white/85">تعادل</span>}
            {hasCountdown && left !== null && <Countdown ms={left} />}
            {upcoming && left !== null && left <= 0 && <span className="text-xs font-bold text-white/90">تنطلق خلال لحظات…</span>}
          </div>
          <Team name={match.away.name} logo={match.away.logo} dim={winner === "home"} winner={winner === "away"} bare={upcoming} />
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
