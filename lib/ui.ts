/** قوالب واجهة الموقع العامة — تُختار من لوحة التحكم ولا تمس البيانات (المباريات/الأخبار/الإعدادات الأخرى) */

export type UiTemplate = "pro" | "classic";
export type ColorMode = "light" | "dark" | "auto";
export type HeroStyle = "teams" | "brand";

export interface UiSettings {
  template: UiTemplate; // pro = القالب الاحترافي الجديد، classic = المظهر السابق
  colorMode: ColorMode; // الوضع الفاتح / الداكن / حسب جهاز الزائر
  heroStyle: HeroStyle; // خلفية بطاقة المباراة: ألوان الفريقين أو ألوان الهوية
  showCountdown: boolean; // العد التنازلي قبل المباراة
  homeSummary: boolean; // شريط ملخص اليوم (عدد المباريات / المباشر) في الرئيسية — القالب الاحترافي
}

export const DEFAULT_UI: UiSettings = {
  template: "pro",
  colorMode: "light",
  heroStyle: "teams",
  showCountdown: true,
  homeSummary: true,
};

const TEMPLATES: UiTemplate[] = ["pro", "classic"];
const MODES: ColorMode[] = ["light", "dark", "auto"];
const HEROES: HeroStyle[] = ["teams", "brand"];

export function sanitizeUi(input: unknown, base: UiSettings = DEFAULT_UI): UiSettings {
  const x = (input && typeof input === "object" ? input : {}) as Partial<UiSettings>;
  const b = { ...DEFAULT_UI, ...base };
  return {
    template: TEMPLATES.includes(x.template as UiTemplate) ? (x.template as UiTemplate) : b.template,
    colorMode: MODES.includes(x.colorMode as ColorMode) ? (x.colorMode as ColorMode) : b.colorMode,
    heroStyle: HEROES.includes(x.heroStyle as HeroStyle) ? (x.heroStyle as HeroStyle) : b.heroStyle,
    showCountdown: typeof x.showCountdown === "boolean" ? x.showCountdown : b.showCountdown,
    homeSummary: typeof x.homeSummary === "boolean" ? x.homeSummary : b.homeSummary,
  };
}

/** سكربت صغير يُنفَّذ قبل الرسم لتفعيل الوضع الداكن حسب جهاز الزائر (وضع auto) دون وميض */
export const AUTO_DARK_SCRIPT =
  "try{var m=window.matchMedia('(prefers-color-scheme: dark)');var a=function(){document.documentElement.classList.toggle('dark',m.matches)};a();m.addEventListener&&m.addEventListener('change',a)}catch(e){}";
