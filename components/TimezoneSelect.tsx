"use client";

import { useTimezone } from "./TimezoneProvider";
import { TIMEZONES, gmtOffset } from "@/lib/time";
import { ClockIcon } from "./Icons";

/** Compact timezone picker for the header: auto (device) or a fixed zone. Saved in the visitor's browser. */
export default function TimezoneSelect({ onDark = false }: { onDark?: boolean }) {
  const { tz, mode, ready, setManual, setAuto } = useTimezone();
  const list = TIMEZONES.some((t) => t.tz === tz) ? TIMEZONES : [{ tz, label: tz }, ...TIMEZONES];

  return (
    <div className={`flex min-w-0 items-center gap-1.5 text-xs sm:text-sm ${onDark ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>
      <ClockIcon className={`hidden h-4 w-4 shrink-0 sm:block ${onDark ? "text-white/90" : "text-sky-brand"}`} />
      <span dir="ltr" className="hidden shrink-0 rounded bg-slate-100 min-[400px]:inline px-1.5 py-0.5 text-[11px] font-bold text-slate-800 sm:text-xs dark:bg-slate-800 dark:text-slate-100">
        {ready ? gmtOffset(tz) : "GMT"}
      </span>
      <select
        aria-label="اختيار المنطقة الزمنية"
        value={mode === "auto" ? "auto" : tz}
        onChange={(e) => (e.target.value === "auto" ? setAuto() : setManual(e.target.value))}
        className={`h-8 w-full min-w-0 max-w-[9rem] rounded-lg border bg-white px-1.5 text-xs text-slate-800 ${onDark ? "border-white/40 shadow-sm" : "border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"} focus:border-sky-brand focus:outline-none sm:max-w-[15rem] sm:text-sm`}
      >
        <option value="auto">تلقائي ({ready && mode === "auto" ? tz : "حسب جهازك"})</option>
        {list.map((t) => (
          <option key={t.tz} value={t.tz}>
            {t.label}
          </option>
        ))}
      </select>
    </div>
  );
}
