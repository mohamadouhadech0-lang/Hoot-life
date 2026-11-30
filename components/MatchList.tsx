"use client";

import { useEffect, useMemo, useState } from "react";
import { dayKey, relativeDayKey } from "@/lib/time";
import { DAY_OFFSET, DEFAULT_DAY_TABS, type DayKey, type DayTabsSettings } from "@/lib/dayTabs";
import DayTabs from "./DayTabs";
import { useTimezone } from "./TimezoneProvider";
import type { PublicMatch } from "./MatchCard";
import LeagueGroup from "./LeagueGroup";
import { leagueName, leaguePriority } from "@/lib/leagues";

const ORDER = { live: 0, upcoming: 1, finished: 2 } as const;

export default function MatchList({
  initial,
  dayTabs = DEFAULT_DAY_TABS,
}: {
  initial: PublicMatch[];
  dayTabs?: DayTabsSettings;
}) {
  const { tz } = useTimezone();
  const [tab, setTab] = useState<DayKey>("today");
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

  const targetKey = relativeDayKey(DAY_OFFSET[tab], tz, now);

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

  return (
    <section>
      <DayTabs settings={dayTabs} active={tab} onSelect={setTab} />

      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <div className="rounded-2xl bg-slate-100 p-10 text-center text-slate-500">لا توجد مباريات في هذا اليوم</div>
        )}
        {/* لا إعلانات بين الدوريات: القائمة متصلة بلا فواصل */}
        {groups.map((g) => (
          <LeagueGroup key={g.key} name={g.name} country={g.country} logo={g.logo} matches={g.matches} />
        ))}
      </div>
    </section>
  );
}
