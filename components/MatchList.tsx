"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import type { AdSlot as Ad } from "@/lib/types";
import { dayKey, formatDate, relativeDayKey } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";
import type { PublicMatch } from "./MatchCard";
import LeagueGroup from "./LeagueGroup";
import { leagueName, leaguePriority } from "@/lib/leagues";
import HtmlEmbed from "./HtmlEmbed";
import { CalendarIcon } from "./Icons";

type Tab = "yesterday" | "today" | "tomorrow";

const TABS: { key: Tab; label: string; offset: number; color: string; ring: string }[] = [
  { key: "yesterday", label: "مباريات الأمس", offset: -1, color: "bg-coral", ring: "ring-coral/40" },
  { key: "today", label: "مباريات اليوم", offset: 0, color: "bg-sky-brand", ring: "ring-sky-brand/40" },
  { key: "tomorrow", label: "مباريات الغد", offset: 1, color: "bg-violet-brand", ring: "ring-violet-brand/40" },
];

const ORDER = { live: 0, upcoming: 1, finished: 2 } as const;

export default function MatchList({ initial, ads }: { initial: PublicMatch[]; ads: Ad[] }) {
  const { tz, ready } = useTimezone();
  const [tab, setTab] = useState<Tab>("today");
  const [matches, setMatches] = useState(initial);
  const [now, setNow] = useState(() => Date.now());

  // تحديث النتائج كل 60 ثانية
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const r = await fetch("/api/matches", { cache: "no-store" });
        if (r.ok) setMatches((await r.json()).matches);
      } catch {
        /* تجاهل */
      }
      setNow(Date.now());
    }, 60000);
    return () => clearInterval(t);
  }, []);

  const current = TABS.find((t) => t.key === tab)!;
  const targetKey = relativeDayKey(current.offset, tz, now);

  const list = useMemo(
    () =>
      matches
        .filter((m) => dayKey(m.kickoff, tz) === targetKey)
        .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.kickoff.localeCompare(b.kickoff)),
    [matches, tz, targetKey]
  );

  // تجميع المباريات حسب البطولة (البطولة + الدولة)، المباشرة أولاً ثم حسب أهمية الدوري ثم أقرب موعد
  const groups = useMemo(() => {
    const map = new Map<string, PublicMatch[]>();
    for (const m of list) {
      const key = `${m.competition.trim().toLowerCase()}|${m.country.trim().toLowerCase()}`;
      const g = map.get(key);
      if (g) g.push(m);
      else map.set(key, [m]);
    }
    return [...map.entries()]
      .map(([key, ms]) => {
        const { competition, country } = ms[0];
        const name = leagueName(competition, country);
        return {
          key,
          name,
          // لا داعي لإظهار الدولة إذا كان الاسم معرّباً (مثل «الدوري الإسباني»)
          country: name === competition.trim() ? country.trim() : "",
          logo: ms.find((m) => m.competitionLogo)?.competitionLogo,
          matches: ms,
          live: ms.some((m) => m.status === "live"),
          priority: leaguePriority(competition, country),
          first: ms.reduce((a, m) => (m.kickoff < a ? m.kickoff : a), ms[0].kickoff),
        };
      })
      .sort((a, b) => Number(b.live) - Number(a.live) || a.priority - b.priority || a.first.localeCompare(b.first));
  }, [list]);

  const betweenAds = ads.filter((a) => a.enabled && a.position === "between_matches" && a.code.trim());

  return (
    <section>
      {/* Today's date — left side under the header (justify-end = left in RTL). Fixed height avoids layout shift. */}
      <div className="mb-3 flex h-7 justify-end">
        <p className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 sm:text-sm">
          <CalendarIcon className="h-4 w-4 shrink-0 text-sky-brand" />
          {ready ? <span className="whitespace-nowrap">{formatDate(new Date(now).toISOString(), tz)}</span> : <span className="w-32" />}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-pressed={active}
              className={`${t.color} relative rounded-xl px-2 py-3 text-sm font-bold text-white transition sm:text-base ${
                active ? `scale-[1.03] shadow-lg ring-4 ${t.ring}` : "opacity-75 hover:opacity-100"
              }`}
            >
              {t.label}
              {active && <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-sm bg-inherit" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <div className="rounded-2xl bg-slate-100 p-10 text-center text-slate-500">لا توجد مباريات في هذا اليوم</div>
        )}
        {groups.map((g, i) => (
          <Fragment key={g.key}>
            <LeagueGroup name={g.name} country={g.country} logo={g.logo} matches={g.matches} />
            {/* إعلان بين المباريات: بعد كل بطولتين */}
            {betweenAds.length > 0 && (i + 1) % 2 === 0 && i !== groups.length - 1 && (
              <HtmlEmbed
                html={betweenAds[Math.floor(i / 2) % betweenAds.length].code}
                className="ad-box flex justify-center overflow-hidden"
              />
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
