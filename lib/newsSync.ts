import "server-only";
import { readDB, updateDB, uid } from "./db";
import { sanitizeArticle } from "./news";
import type { NewsApiSettings, NewsArticle } from "./types";

const DAY = 86400000;
const MAX_API_ARTICLES = 300;
const KEEP_DAYS = 30;

type Fetched = Omit<NewsArticle, "id" | "origin" | "published" | "locked" | "content"> & { externalId: string };

const trimSlash = (u: string) => u.replace(/\/+$/, "");

async function getJSON(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    const msg = json?.errors?.[0] || json?.message || json?.error || text.slice(0, 200);
    throw new Error(`HTTP ${res.status}: ${typeof msg === "string" ? msg : JSON.stringify(msg)}`);
  }
  if (json === null) throw new Error("الاستجابة ليست JSON صالحاً");
  return json;
}

const pick = (o: any, ...keys: string[]) => {
  for (const k of keys) {
    const v = k.split(".").reduce((x: any, p) => (x == null ? x : x[p]), o);
    if (v != null && v !== "") return v;
  }
  return "";
};

function normalize(raw: any): Fetched | null {
  const title = String(pick(raw, "title", "headline", "name")).trim();
  const url = String(pick(raw, "url", "link")).trim();
  if (!title) return null;
  return {
    externalId: String(pick(raw, "id", "url", "link") || title),
    title,
    summary: String(pick(raw, "summary", "description", "excerpt", "content")),
    image: String(pick(raw, "image", "urlToImage", "image_url", "thumbnail")),
    url,
    source: String(pick(raw, "source.name", "source", "author")),
    teams: Array.isArray(raw?.teams) ? raw.teams.join(", ") : String(pick(raw, "teams", "team")),
    competition: String(pick(raw, "competition", "league")),
    publishedAt: String(pick(raw, "publishedAt", "published_at", "pubDate", "date")),
  };
}

export async function fetchNews(cfg: NewsApiSettings): Promise<Fetched[]> {
  const base = trimSlash(cfg.baseUrl || "");
  const q = encodeURIComponent(cfg.query || "كرة القدم");
  const lang = encodeURIComponent(cfg.language || "ar");
  let items: any[];
  if (cfg.provider === "gnews") {
    if (!cfg.apiKey) throw new Error("أدخل مفتاح GNews أولاً");
    const j = await getJSON(`${base || "https://gnews.io/api/v4"}/search?q=${q}&lang=${lang}&max=50&sortby=publishedAt&apikey=${encodeURIComponent(cfg.apiKey)}`);
    items = j.articles || [];
  } else if (cfg.provider === "newsapi") {
    if (!cfg.apiKey) throw new Error("أدخل مفتاح NewsAPI أولاً");
    const j = await getJSON(`${base || "https://newsapi.org/v2"}/everything?q=${q}&language=${lang}&sortBy=publishedAt&pageSize=50`, {
      "X-Api-Key": cfg.apiKey,
    });
    if (j.status === "error") throw new Error(j.message || "خطأ من NewsAPI");
    items = j.articles || [];
  } else {
    if (!base) throw new Error("أدخل رابط الـ API المخصص");
    const headers: Record<string, string> = cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}`, "x-api-key": cfg.apiKey } : {};
    const j = await getJSON(base, headers);
    items = Array.isArray(j) ? j : j.articles || j.news || j.data || j.items || j.results || [];
  }
  if (!Array.isArray(items)) throw new Error("لم يتم العثور على مصفوفة أخبار في الاستجابة");
  return items.map(normalize).filter((x): x is Fetched => !!x);
}

export async function testNews(cfg: NewsApiSettings): Promise<string> {
  const list = await fetchNews(cfg);
  return `متصل ✓ — تم العثور على ${list.length} خبر${list[0] ? ` (أحدثها: «${list[0].title.slice(0, 60)}»)` : ""}`;
}

export async function syncNews(): Promise<{ added: number; updated: number; total: number }> {
  const cfg = (await readDB()).settings.newsApi;
  let list: Fetched[];
  try {
    list = await fetchNews(cfg);
  } catch (e: any) {
    await updateDB((db) => {
      db.settings.newsApi.lastSync = new Date().toISOString();
      db.settings.newsApi.lastSyncMessage = `فشل: ${e?.message || e}`;
    });
    throw e;
  }

  let added = 0;
  let updated = 0;
  // الجلب (البطيء) تم أعلاه؛ القراءة والكتابة هنا متتاليتان لتقليل التعارض مع تعديلات أخرى
  await updateDB((db) => {
    for (const n of list) {
      const ex = db.news.find((a) => a.origin === "api" && (a.externalId === n.externalId || (n.url && a.url === n.url)));
      if (ex) {
        if (ex.locked) continue;
        Object.assign(ex, sanitizeArticle({ ...n, content: ex.content, published: ex.published }, ex));
        updated++;
      } else {
        db.news.push(sanitizeArticle({ ...n, published: true }, { id: uid("n"), origin: "api", externalId: n.externalId }));
        added++;
      }
    }
    // تنظيف: حذف أخبار الـ API القديمة غير المعدّلة، والإبقاء على حد أقصى
    const cutoff = Date.now() - KEEP_DAYS * DAY;
    db.news = db.news.filter((a) => a.origin !== "api" || a.locked || new Date(a.publishedAt).getTime() >= cutoff);
    const apiItems = db.news.filter((a) => a.origin === "api" && !a.locked).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (apiItems.length > MAX_API_ARTICLES) {
      const drop = new Set(apiItems.slice(MAX_API_ARTICLES).map((a) => a.id));
      db.news = db.news.filter((a) => !drop.has(a.id));
    }
    db.settings.newsApi.lastSync = new Date().toISOString();
    db.settings.newsApi.lastSyncMessage = `نجاح: أضيف ${added} وحُدّث ${updated}`;
  });
  return { added, updated, total: list.length };
}

/** مزامنة تلقائية للأخبار عند انتهاء المدة (تُستدعى في الخلفية من صفحة المباراة) */
export async function maybeAutoSyncNews() {
  try {
    const cfg = (await readDB()).settings.newsApi;
    if (!cfg.enabled || !cfg.autoSync) return;
    if (cfg.provider === "custom" ? !cfg.baseUrl : !cfg.apiKey) return;
    const last = cfg.lastSync ? new Date(cfg.lastSync).getTime() : 0;
    if (Date.now() - last < Math.max(5, cfg.syncIntervalMinutes || 60) * 60000) return;
    await syncNews();
  } catch {
    /* تجاهل أخطاء المزامنة التلقائية */
  }
}
