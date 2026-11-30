import type { Branding } from "./types";

/** Site identity (logo + theme colors). Shared by server and client — no secrets here. */

export const DEFAULT_BRANDING: Branding = {
  logo: "",
  primaryColor: "#29a9e1",
  accentColor: "#7b5cd6",
  logoHeight: 56,
  logoWidth: 180,
};

export const LOGO_WIDTH_MIN = 60;
export const LOGO_WIDTH_MAX = 260;

/** Clamp a logo width to the allowed range; null when not a number. */
export function clampLogoWidth(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return null;
  return Math.max(LOGO_WIDTH_MIN, Math.min(LOGO_WIDTH_MAX, n));
}

export const LOGO_SIZE_MIN = 32;
/** The header has a fixed height (64px phones / 76px desktop): the logo is capped at 64px (52px on phones). */
export const LOGO_SIZE_MAX = 64;
export const LOGO_SIZE_PRESETS: { name: string; size: number }[] = [
  { name: "صغير", size: 40 },
  { name: "متوسط", size: 48 },
  { name: "كبير", size: 56 },
  { name: "الأقصى", size: 64 },
];

/** Clamp a logo height to the allowed range; null when not a number. */
export function clampLogoSize(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return null;
  return Math.max(LOGO_SIZE_MIN, Math.min(LOGO_SIZE_MAX, n));
}

export const COLOR_PRESETS: { name: string; primary: string; accent: string }[] = [
  { name: "السماوي (الافتراضي)", primary: "#29a9e1", accent: "#7b5cd6" },
  { name: "الأخضر", primary: "#16a34a", accent: "#0f766e" },
  { name: "الأحمر", primary: "#dc2626", accent: "#7a1f2b" },
  { name: "البرتقالي", primary: "#ea580c", accent: "#b45309" },
  { name: "الأزرق الداكن", primary: "#1d4ed8", accent: "#0f172a" },
  { name: "البنفسجي", primary: "#7c3aed", accent: "#db2777" },
  { name: "الذهبي", primary: "#ca8a04", accent: "#1e293b" },
  { name: "الفيروزي", primary: "#0891b2", accent: "#4f46e5" },
];

export const LOGO_MAX_LENGTH = 400_000; // ~300KB image as a data URL

const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColor = (v: unknown): v is string => typeof v === "string" && HEX.test(v.trim());

export function normalizeHex(v: string): string | null {
  let s = v.trim().toLowerCase();
  if (!s.startsWith("#")) s = "#" + s;
  if (/^#[0-9a-f]{3}$/.test(s)) s = "#" + [...s.slice(1)].map((c) => c + c).join("");
  return HEX.test(s) ? s : null;
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Darken a color by mixing it with black (amount 0..1). */
function darken(hex: string, amount: number): [number, number, number] {
  return rgb(hex).map((c) => Math.round(c * (1 - amount))) as [number, number, number];
}

/** Accepted logo values: an image data URL, an http(s) URL, or a site path like /logo.png */
export function isValidLogo(v: string): boolean {
  if (!v) return true;
  if (v.length > LOGO_MAX_LENGTH) return false;
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i.test(v)) return true;
  if (/^\/(?!\/)[^\s"'<>]*$/.test(v)) return true;
  try {
    const u = new URL(v);
    return (u.protocol === "https:" || u.protocol === "http:") && !/[\s"'<>]/.test(v);
  } catch {
    return false;
  }
}

export function sanitizeBranding(input: unknown, base: Branding = DEFAULT_BRANDING): Branding {
  const b = (input && typeof input === "object" ? input : {}) as Partial<Branding>;
  const logo = typeof b.logo === "string" ? b.logo.trim() : base.logo;
  const primary = typeof b.primaryColor === "string" ? normalizeHex(b.primaryColor) : null;
  const accent = typeof b.accentColor === "string" ? normalizeHex(b.accentColor) : null;
  return {
    logo: isValidLogo(logo) ? logo : base.logo,
    primaryColor: primary || base.primaryColor,
    accentColor: accent || base.accentColor,
    logoHeight: clampLogoSize(b.logoHeight) ?? base.logoHeight ?? DEFAULT_BRANDING.logoHeight,
    logoWidth: clampLogoWidth(b.logoWidth) ?? base.logoWidth ?? DEFAULT_BRANDING.logoWidth,
  };
}

/** CSS custom properties consumed by tailwind.config.ts (sky-brand / sky-dark / violet-brand). */
export function themeVars(b: Branding): Record<string, string> {
  const p = isHexColor(b.primaryColor) ? b.primaryColor : DEFAULT_BRANDING.primaryColor;
  const a = isHexColor(b.accentColor) ? b.accentColor : DEFAULT_BRANDING.accentColor;
  return {
    "--c-primary": rgb(p).join(" "),
    "--c-primary-dark": darken(p, 0.15).join(" "),
    "--c-accent": rgb(a).join(" "),
  };
}

export function themeCss(b: Branding): string {
  const vars = themeVars(b);
  return `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`;
}
