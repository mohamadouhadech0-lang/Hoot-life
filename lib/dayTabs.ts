/** Settings for the home-page day buttons (yesterday / today / tomorrow). Shared by server and client. */

export type DayKey = "yesterday" | "today" | "tomorrow";
export type DayTabsSize = "sm" | "md" | "lg";

export interface DayTabStyle {
  label: string; // "" = default label
  bg: string; // "" = theme default (#rrggbb otherwise)
  activeBg: string; // "" = same as bg
  text: string; // "" = white
}

export interface DayTabsSettings {
  size: DayTabsSize;
  fontSize: number; // px, 0 = size preset default
  borderColor: string; // ring/shadow of the active button, "" = bg at 40%
  shadow: boolean; // shadow under the active button
  tabs: Record<DayKey, DayTabStyle>;
}

export const DAY_KEYS: DayKey[] = ["yesterday", "today", "tomorrow"];
export const DAY_OFFSET: Record<DayKey, number> = { yesterday: -1, today: 0, tomorrow: 1 };
export const DAY_DEFAULT_LABEL: Record<DayKey, string> = {
  yesterday: "مباريات الأمس",
  today: "مباريات اليوم",
  tomorrow: "مباريات الغد",
};
/** Theme defaults when no color is set: coral, primary, accent (follow the branding colors). */
export const DAY_DEFAULT_BG: Record<DayKey, string> = {
  yesterday: "#f0625f",
  today: "rgb(var(--c-primary))",
  tomorrow: "rgb(var(--c-accent))",
};

/** Compact, wide buttons: small vertical padding, with a min height that stays easy to tap. */
export const DAY_SIZE_PRESETS: Record<DayTabsSize, { name: string; font: number; padY: number; minH: number; radius: number }> = {
  sm: { name: "صغير", font: 13, padY: 4, minH: 34, radius: 10 },
  md: { name: "متوسط", font: 14, padY: 6, minH: 38, radius: 12 },
  lg: { name: "كبير", font: 16, padY: 8, minH: 44, radius: 14 },
};
export const DAY_FONT_MIN = 10;
export const DAY_FONT_MAX = 28;

export const DEFAULT_DAY_TABS: DayTabsSettings = {
  size: "md",
  fontSize: 0,
  borderColor: "",
  shadow: true,
  tabs: {
    yesterday: { label: "", bg: "", activeBg: "", text: "" },
    today: { label: "", bg: "", activeBg: "", text: "" },
    tomorrow: { label: "", bg: "", activeBg: "", text: "" },
  },
};

const HEX = /^#[0-9a-f]{6}$/i;
const color = (v: unknown) => (typeof v === "string" && HEX.test(v.trim()) ? v.trim().toLowerCase() : "");

export function sanitizeDayTabs(input: unknown): DayTabsSettings {
  const b = (input && typeof input === "object" ? input : {}) as Partial<DayTabsSettings>;
  const size: DayTabsSize = b.size === "sm" || b.size === "lg" ? b.size : "md";
  const f = Math.round(Number(b.fontSize));
  const tabsIn = (b.tabs && typeof b.tabs === "object" ? b.tabs : {}) as Partial<Record<DayKey, Partial<DayTabStyle>>>;
  const tabs = {} as Record<DayKey, DayTabStyle>;
  for (const k of DAY_KEYS) {
    const t = tabsIn[k] || {};
    tabs[k] = {
      label: typeof t.label === "string" ? t.label.trim().slice(0, 40) : "",
      bg: color(t.bg),
      activeBg: color(t.activeBg),
      text: color(t.text),
    };
  }
  return {
    size,
    fontSize: Number.isFinite(f) && f >= DAY_FONT_MIN && f <= DAY_FONT_MAX ? f : 0,
    borderColor: color(b.borderColor),
    shadow: b.shadow === undefined ? true : Boolean(b.shadow),
    tabs,
  };
}
