"use client";

import Link from "next/link";
import { useTimezone } from "./TimezoneProvider";
import { TIMEZONES, gmtOffset } from "@/lib/time";
import { ClockIcon } from "./Icons";

export default function TopBar({ siteName }: { siteName: string }) {
  const { tz, mode, ready, setManual, setAuto } = useTimezone();
  const list = TIMEZONES.some((t) => t.tz === tz) ? TIMEZONES : [{ tz, label: tz }, ...TIMEZONES];

  return (
    <div className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-3 py-2">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-brand text-white">⚽</span>
          {siteName}
        </Link>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
          <ClockIcon className="h-4 w-4 text-sky-brand" />
          <span className="hidden sm:inline">توقيت العرض:</span>
          <span dir="ltr" className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-800">
            {ready ? gmtOffset(tz) : "…"}
          </span>
          <select
            aria-label="اختيار المنطقة الزمنية"
            value={mode === "auto" ? "auto" : tz}
            onChange={(e) => (e.target.value === "auto" ? setAuto() : setManual(e.target.value))}
            className="max-w-[9.5rem] sm:max-w-none rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs sm:text-sm focus:border-sky-brand focus:outline-none"
          >
            <option value="auto">تلقائي ({ready && mode === "auto" ? tz : "حسب جهازك"})</option>
            {list.map((t) => (
              <option key={t.tz} value={t.tz}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
