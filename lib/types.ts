import type { DayTabsSettings } from "./dayTabs";
import type { PlayerTheme } from "./playerTheme";

import type { UiSettings } from "./ui";

export type { PlayerTheme, UiSettings };

export type MatchStatus = "upcoming" | "live" | "finished";

export interface Team {
  name: string;
  logo: string; // رابط صورة الشعار (اختياري)
}

export interface StreamServer {
  id: string;
  name: string; // مثال: سيرفر 1 - HD
  // html = كود تضمين / iframe ، url = رابط صفحة مشغّل (iframe) ، video = ملف فيديو مباشر مرخّص (mp4 / m3u8)
  type: "html" | "url" | "video";
  quality?: Quality;
  content: string;
}

export type Quality = "" | "SD" | "HD" | "FHD" | "4K";
export const QUALITIES: Quality[] = ["", "SD", "HD", "FHD", "4K"];

export interface StandingRow {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number; // أهداف له
  ga: number; // أهداف عليه
}

export interface Coverage {
  title: string;
  body: string; // HTML من المحرر
  homeLineup: string; // لاعب في كل سطر
  awayLineup: string;
  published: boolean;
  updatedAt?: string;
}

export interface Match {
  id: string;
  externalId?: string;
  home: Team;
  away: Team;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  kickoff: string; // ISO UTC
  channel: string;
  country: string;
  competition: string;
  competitionLogo?: string; // شعار البطولة (من الـ API أو يدوياً)
  minute?: number | null; // دقيقة المباراة الجارية (من الـ API إن توفرت)
  servers: StreamServer[];
  coverage: Coverage;
  source?: "manual" | "api";
  locked?: boolean; // منع التحديث التلقائي من الـ API من الكتابة فوق التعديلات اليدوية
}

export type AdPosition =
  | "top_table"
  | "between_matches"
  | "above_player"
  | "below_player"
  | "page_bottom";

export interface AdSlot {
  id: string;
  name: string;
  code: string;
  enabled: boolean;
  position: AdPosition;
}

export type ApiProvider = "api-football" | "football-data" | "custom";

export interface ApiSettings {
  provider: ApiProvider;
  baseUrl: string;
  apiKey: string;
  autoSync: boolean;
  syncIntervalMinutes: number;
  filter: string; // تصفية البطولات (أسماء أو معرفات مفصولة بفواصل) - فارغ = الكل
  lastSync?: string;
  lastSyncMessage?: string;
}

export interface Branding {
  logo: string; // data URL مرفوع، أو رابط http(s)، أو مسار مثل /logo.png — فارغ = الشعار الافتراضي
  primaryColor: string; // #rrggbb
  accentColor: string; // #rrggbb
  logoHeight: number; // ارتفاع الشعار في الهيدر بالبكسل (32–64)
  logoWidth: number; // أقصى عرض للشعار في الهيدر بالبكسل (60–260)
}

export type NewsProvider = "gnews" | "newsapi" | "custom";

export interface NewsApiSettings {
  enabled: boolean; // تفعيل جلب الأخبار من الـ API
  provider: NewsProvider;
  baseUrl: string;
  apiKey: string;
  query: string; // كلمات البحث
  language: string; // ar / en ...
  autoSync: boolean;
  syncIntervalMinutes: number;
  lastSync?: string;
  lastSyncMessage?: string;
}

export interface NewsArticle {
  id: string;
  origin: "manual" | "api";
  externalId?: string; // رابط الخبر الأصلي للأخبار المجلوبة (لمنع التكرار)
  title: string;
  summary: string; // ملخص نصي قصير
  content: string; // HTML من المحرر (اختياري)
  image: string; // رابط الصورة
  url: string; // رابط المصدر الخارجي (اختياري)
  source: string; // اسم المصدر
  teams: string; // أسماء فرق مرتبطة مفصولة بفواصل
  competition: string; // البطولة المرتبطة
  publishedAt: string; // ISO
  published: boolean;
  locked?: boolean; // عدّله المدير → لا تكتب المزامنة فوقه
}

export interface Settings {
  siteName: string;
  branding: Branding;
  dayTabs: DayTabsSettings;
  api: ApiSettings;
  newsApi: NewsApiSettings;
  playerTheme: PlayerTheme;
  ui: UiSettings;
  ads: AdSlot[];
}

export interface DB {
  matches: Match[];
  news: NewsArticle[];
  settings: Settings;
  standings: Record<string, StandingRow[]>; // مفتاحها اسم البطولة
}

export function points(r: StandingRow) {
  return r.won * 3 + r.drawn;
}

export function sortStandings(rows: StandingRow[]) {
  return [...rows].sort(
    (a, b) => points(b) - points(a) || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.team.localeCompare(b.team)
  );
}

export const AD_POSITION_LABELS: Record<AdPosition, string> = {
  top_table: "أعلى الجدول (غير معروض حالياً)",
  between_matches: "بين المباريات (غير معروض حالياً)",
  above_player: "فوق مشغل الفيديو (غير معروض حالياً)",
  below_player: "أسفل مشغل الفيديو",
  page_bottom: "أسفل الصفحة",
};

export const STATUS_LABELS: Record<MatchStatus, string> = {
  upcoming: "لم تبدأ بعد",
  live: "جارية الآن",
  finished: "انتهت",
};
