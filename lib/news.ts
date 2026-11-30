import type { Match, NewsApiSettings, NewsArticle, NewsProvider } from "./types";

export const NEWS_PROVIDERS: NewsProvider[] = ["gnews", "newsapi", "custom"];

export const NEWS_PROVIDER_URLS: Record<NewsProvider, string> = {
  gnews: "https://gnews.io/api/v4",
  newsapi: "https://newsapi.org/v2",
  custom: "",
};

export const DEFAULT_NEWS_API: NewsApiSettings = {
  enabled: false,
  provider: "gnews",
  baseUrl: NEWS_PROVIDER_URLS.gnews,
  apiKey: "",
  query: "كرة القدم",
  language: "ar",
  autoSync: false,
  syncIntervalMinutes: 60,
};

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export function sanitizeNewsApi(a: Partial<NewsApiSettings> | undefined, prev: NewsApiSettings = DEFAULT_NEWS_API): NewsApiSettings {
  const x = a || {};
  return {
    ...prev,
    enabled: x.enabled === undefined ? prev.enabled : Boolean(x.enabled),
    provider: NEWS_PROVIDERS.includes(x.provider as NewsProvider) ? (x.provider as NewsProvider) : prev.provider,
    baseUrl: x.baseUrl === undefined ? prev.baseUrl : str(x.baseUrl, 500),
    apiKey: x.apiKey === undefined ? prev.apiKey : str(x.apiKey, 300),
    query: x.query === undefined ? prev.query : str(x.query, 300),
    language: x.language === undefined ? prev.language : str(x.language, 10).toLowerCase(),
    autoSync: x.autoSync === undefined ? prev.autoSync : Boolean(x.autoSync),
    syncIntervalMinutes: Math.max(5, Math.min(1440, Number(x.syncIntervalMinutes ?? prev.syncIntervalMinutes) || 60)),
    lastSync: x.lastSync ?? prev.lastSync,
    lastSyncMessage: x.lastSyncMessage ?? prev.lastSyncMessage,
  };
}

/** يقبل روابط http(s) أو مسارات داخلية تبدأ بـ / فقط */
export function safeUrl(v: unknown, allowPath = true): string {
  const s = str(v, 2000);
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (allowPath && s.startsWith("/") && !s.startsWith("//")) return s;
  return "";
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

export function sanitizeArticle(b: Partial<NewsArticle>, base: Pick<NewsArticle, "id" | "origin"> & Partial<NewsArticle>): NewsArticle {
  const date = new Date(String(b.publishedAt ?? ""));
  return {
    id: base.id,
    origin: base.origin,
    externalId: base.externalId,
    title: str(b.title, 300),
    summary: stripTags(str(b.summary, 2000)).slice(0, 600),
    content: String(b.content ?? "").slice(0, 100000),
    image: safeUrl(b.image),
    url: safeUrl(b.url, false),
    source: str(b.source, 80),
    teams: str(b.teams, 300),
    competition: str(b.competition, 120),
    publishedAt: isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
    published: b.published === undefined ? true : Boolean(b.published),
    locked: base.locked,
  };
}

/** تطبيع النص العربي للمقارنة (حذف التشكيل وتوحيد الهمزات والتاء المربوطة) */
export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

const list = (s: string) =>
  s
    .split(/[,،]/)
    .map((x) => norm(x))
    .filter((x) => x.length >= 2);

/**
 * يرتّب الأخبار حسب قربها من المباراة:
 * فرق مرتبطة صراحةً > ذكر الفريق في النص > نفس البطولة > أخبار عامة (غير مرتبطة بفريق أو بطولة).
 * الأخبار المرتبطة بفرق/بطولات أخرى تُستبعد.
 */
export function relatedNews(all: NewsArticle[], match: Pick<Match, "home" | "away" | "competition">, limit = 8): NewsArticle[] {
  const home = norm(match.home.name);
  const away = norm(match.away.name);
  const comp = norm(match.competition || "");
  const has = (hay: string, needle: string) => needle.length >= 2 && hay.includes(needle);

  const scored = all
    .filter((a) => a.published && a.title)
    .map((a) => {
      const teams = list(a.teams);
      const aComp = norm(a.competition);
      const text = norm(`${a.title} ${a.summary}`);
      let score = 0;
      if (teams.some((t) => has(t, home) || has(home, t))) score += 10;
      if (teams.some((t) => has(t, away) || has(away, t))) score += 10;
      if (has(text, home)) score += 6;
      if (has(text, away)) score += 6;
      if (comp && aComp && (aComp === comp || has(aComp, comp) || has(comp, aComp))) score += 5;
      if (comp && has(text, comp)) score += 3;
      // خبر عام غير مرتبط بفريق أو بطولة
      if (!score && !teams.length && !aComp) score = 1;
      return { a, score };
    })
    .filter((x) => x.score > 0);

  scored.sort((x, y) => y.score - x.score || y.a.publishedAt.localeCompare(x.a.publishedAt));
  return scored.slice(0, limit).map((x) => x.a);
}
