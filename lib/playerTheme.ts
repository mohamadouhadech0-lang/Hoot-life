import { normalizeHex } from "./branding";

/** ألوان قسم «البث المباشر» في صفحة المباراة — يتحكم بها المدير من لوحة التحكم */
export interface PlayerTheme {
  sectionBg: string; // خلفية صندوق البث
  titleColor: string; // لون عنوان «البث المباشر»
  textColor: string; // لون النصوص الثانوية (تلميح أسفل المشغل)
  accentColor: string; // الشريط الصغير بجانب العنوان
  activeBg: string; // الزر النشط (مثل «سيرفر 1»)
  activeText: string;
  buttonBg: string; // الأزرار الأخرى (مثل «سيرفر 2»)
  buttonText: string;
  controlBg: string; // زر «إعادة تحميل»
  controlText: string;
  borderColor: string; // حدود الصندوق
  shadowColor: string; // لون التظليل
}

export const PLAYER_THEME_FIELDS: { key: keyof PlayerTheme; label: string; group: string }[] = [
  { key: "sectionBg", label: "خلفية صندوق البث", group: "الصندوق" },
  { key: "borderColor", label: "لون الحدود", group: "الصندوق" },
  { key: "shadowColor", label: "لون التظليل", group: "الصندوق" },
  { key: "titleColor", label: "لون العنوان", group: "النصوص" },
  { key: "accentColor", label: "الشريط بجانب العنوان", group: "النصوص" },
  { key: "textColor", label: "لون النصوص الثانوية", group: "النصوص" },
  { key: "activeBg", label: "خلفية الزر النشط", group: "أزرار السيرفرات" },
  { key: "activeText", label: "نص الزر النشط", group: "أزرار السيرفرات" },
  { key: "buttonBg", label: "خلفية الأزرار الأخرى", group: "أزرار السيرفرات" },
  { key: "buttonText", label: "نص الأزرار الأخرى", group: "أزرار السيرفرات" },
  { key: "controlBg", label: "خلفية زر إعادة التحميل", group: "أزرار التحكم" },
  { key: "controlText", label: "نص زر إعادة التحميل", group: "أزرار التحكم" },
];

/** القيم الافتراضية = المظهر الحالي للموقع */
export const DEFAULT_PLAYER_THEME: PlayerTheme = {
  sectionBg: "#ffffff",
  titleColor: "#1e293b",
  textColor: "#94a3b8",
  accentColor: "#29a9e1",
  activeBg: "#29a9e1",
  activeText: "#ffffff",
  buttonBg: "#f1f5f9",
  buttonText: "#334155",
  controlBg: "#1e293b",
  controlText: "#ffffff",
  borderColor: "#e2e8f0",
  shadowColor: "#0f172a",
};

export const PLAYER_THEME_PRESETS: { name: string; theme: PlayerTheme }[] = [
  { name: "فاتح (الافتراضي)", theme: DEFAULT_PLAYER_THEME },
  {
    name: "داكن",
    theme: {
      sectionBg: "#0f172a",
      titleColor: "#f8fafc",
      textColor: "#94a3b8",
      accentColor: "#38bdf8",
      activeBg: "#38bdf8",
      activeText: "#0f172a",
      buttonBg: "#1e293b",
      buttonText: "#e2e8f0",
      controlBg: "#334155",
      controlText: "#ffffff",
      borderColor: "#1e293b",
      shadowColor: "#000000",
    },
  },
  {
    name: "أحمر رياضي",
    theme: {
      sectionBg: "#ffffff",
      titleColor: "#7f1d1d",
      textColor: "#9ca3af",
      accentColor: "#dc2626",
      activeBg: "#dc2626",
      activeText: "#ffffff",
      buttonBg: "#fef2f2",
      buttonText: "#991b1b",
      controlBg: "#7f1d1d",
      controlText: "#ffffff",
      borderColor: "#fecaca",
      shadowColor: "#7f1d1d",
    },
  },
  {
    name: "أخضر ملعب",
    theme: {
      sectionBg: "#f0fdf4",
      titleColor: "#14532d",
      textColor: "#6b7280",
      accentColor: "#16a34a",
      activeBg: "#16a34a",
      activeText: "#ffffff",
      buttonBg: "#dcfce7",
      buttonText: "#166534",
      controlBg: "#14532d",
      controlText: "#ffffff",
      borderColor: "#bbf7d0",
      shadowColor: "#14532d",
    },
  },
];

/** يقبل فقط ألوان ‎#RRGGBB صالحة؛ أي قيمة غير صالحة تعود للقيمة السابقة */
export function sanitizePlayerTheme(input: unknown, base: PlayerTheme = DEFAULT_PLAYER_THEME): PlayerTheme {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_PLAYER_THEME, ...base };
  for (const k of Object.keys(DEFAULT_PLAYER_THEME) as (keyof PlayerTheme)[]) {
    const v = src[k];
    if (typeof v === "string") {
      const hex = normalizeHex(v);
      if (hex) out[k] = hex;
    }
  }
  return out;
}

/** متغيرات CSS تُطبَّق على قسم البث (القيم مُتحقَّق منها مسبقاً كـ hex) */
export function playerThemeVars(t: PlayerTheme): Record<string, string> {
  return {
    "--pl-bg": t.sectionBg,
    "--pl-title": t.titleColor,
    "--pl-text": t.textColor,
    "--pl-accent": t.accentColor,
    "--pl-active-bg": t.activeBg,
    "--pl-active-text": t.activeText,
    "--pl-btn-bg": t.buttonBg,
    "--pl-btn-text": t.buttonText,
    "--pl-ctrl-bg": t.controlBg,
    "--pl-ctrl-text": t.controlText,
    "--pl-border": t.borderColor,
    // ‎#RRGGBB + شفافية ثابتة للتظليل
    "--pl-shadow": `${t.shadowColor}26`,
    "--pl-active-shadow": `${t.activeBg}4d`,
  };
}

const isDefaultTheme = (t: PlayerTheme) =>
  (Object.keys(DEFAULT_PLAYER_THEME) as (keyof PlayerTheme)[]).every((k) => t[k] === DEFAULT_PLAYER_THEME[k]);

/** نمط قسم البث: متغيرات مخصصة فقط إن عدّلها المدير، وإلا تُستخدم القيم الافتراضية (فاتحة/داكنة) من globals.css */
export function playerSectionStyle(t: PlayerTheme): Record<string, string> | undefined {
  return isDefaultTheme(t) ? undefined : playerThemeVars(t);
}
