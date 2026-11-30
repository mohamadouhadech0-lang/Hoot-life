export const DEFAULT_TZ = "Asia/Riyadh";

export const TIMEZONES: { tz: string; label: string }[] = [
  { tz: "Asia/Riyadh", label: "السعودية - الرياض" },
  { tz: "Africa/Cairo", label: "مصر - القاهرة" },
  { tz: "Asia/Dubai", label: "الإمارات - دبي" },
  { tz: "Asia/Qatar", label: "قطر - الدوحة" },
  { tz: "Asia/Kuwait", label: "الكويت" },
  { tz: "Asia/Bahrain", label: "البحرين" },
  { tz: "Asia/Muscat", label: "عُمان - مسقط" },
  { tz: "Asia/Baghdad", label: "العراق - بغداد" },
  { tz: "Asia/Amman", label: "الأردن - عمّان" },
  { tz: "Asia/Damascus", label: "سوريا - دمشق" },
  { tz: "Asia/Beirut", label: "لبنان - بيروت" },
  { tz: "Asia/Hebron", label: "فلسطين" },
  { tz: "Asia/Aden", label: "اليمن - عدن" },
  { tz: "Africa/Khartoum", label: "السودان - الخرطوم" },
  { tz: "Africa/Tripoli", label: "ليبيا - طرابلس" },
  { tz: "Africa/Tunis", label: "تونس" },
  { tz: "Africa/Algiers", label: "الجزائر" },
  { tz: "Africa/Casablanca", label: "المغرب - الدار البيضاء" },
  { tz: "Africa/Nouakchott", label: "موريتانيا - نواكشوط" },
  { tz: "Europe/Istanbul", label: "تركيا - إسطنبول" },
  { tz: "Europe/London", label: "بريطانيا - لندن" },
  { tz: "Europe/Paris", label: "فرنسا - باريس" },
  { tz: "Europe/Berlin", label: "ألمانيا - برلين" },
  { tz: "America/New_York", label: "أمريكا - نيويورك" },
  { tz: "UTC", label: "التوقيت العالمي UTC" },
];

export function isValidTz(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** YYYY-MM-DD لتاريخ معيّن في منطقة زمنية */
export function dayKey(date: Date | string, tz: string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function relativeDayKey(offsetDays: number, tz: string, now = Date.now()) {
  return dayKey(new Date(now + offsetDays * 86400000), tz);
}

export function formatTime(iso: string, tz: string) {
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(
    new Date(iso)
  );
}

export function formatDate(iso: string, tz: string) {
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    timeZone: tz,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function gmtOffset(tz: string, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(date);
    const v = parts.find((p) => p.type === "timeZoneName")?.value || "GMT";
    return v === "GMT" ? "GMT+0" : v;
  } catch {
    return "";
  }
}
