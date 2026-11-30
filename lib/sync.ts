import "server-only";
import { readDB, writeDB, uid } from "./db";
import type { ApiSettings, Match, MatchStatus } from "./types";

interface Normalized {
  externalId: string;
  home: { name: string; logo: string };
  away: { name: string; logo: string };
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  kickoff: string;
  country: string;
  competition: string;
  competitionId?: string;
  competitionLogo?: string;
  minute?: number | null;
  channel?: string;
}

const DAY = 86400000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);

function trimSlash(u: string) {
  return u.replace(/\/+$/, "");
}

function mapApiFootballStatus(s: string): MatchStatus {
  if (["FT", "AET", "PEN", "AWD", "WO"].includes(s)) return "finished";
  if (["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT", "SUSP"].includes(s)) return "live";
  return "upcoming";
}

function mapFootballDataStatus(s: string): MatchStatus {
  if (["FINISHED", "AWARDED"].includes(s)) return "finished";
  if (["IN_PLAY", "PAUSED", "LIVE", "SUSPENDED"].includes(s)) return "live";
  return "upcoming";
}

async function getJSON(url: string, headers: Record<string, string>) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { headers, cache: "no-store", signal: ctrl.signal });
    const text = await res.text();
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* ignore */
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    if (json === null) throw new Error("الاستجابة ليست JSON صالحاً");
    return json as any;
  } finally {
    clearTimeout(t);
  }
}

async function fetchApiFootball(cfg: ApiSettings): Promise<Normalized[]> {
  const base = trimSlash(cfg.baseUrl || "https://v3.football.api-sports.io");
  const headers = { "x-apisports-key": cfg.apiKey };
  const now = Date.now();
  const days = [now - DAY, now, now + DAY].map((t) => ymd(new Date(t)));
  const out: Normalized[] = [];
  for (const d of days) {
    const j = await getJSON(`${base}/fixtures?date=${d}`, headers);
    if (j.errors && Object.keys(j.errors).length) throw new Error(JSON.stringify(j.errors));
    for (const f of j.response || []) {
      out.push({
        externalId: `af:${f.fixture.id}`,
        home: { name: f.teams.home.name, logo: f.teams.home.logo || "" },
        away: { name: f.teams.away.name, logo: f.teams.away.logo || "" },
        homeScore: f.goals.home,
        awayScore: f.goals.away,
        status: mapApiFootballStatus(f.fixture.status?.short || "NS"),
        kickoff: new Date(f.fixture.date).toISOString(),
        country: f.league.country || "",
        competition: f.league.name || "",
        competitionId: String(f.league.id),
        competitionLogo: f.league.logo || "",
        minute: f.fixture.status?.elapsed ?? null,
      });
    }
  }
  return out;
}

async function fetchFootballData(cfg: ApiSettings): Promise<Normalized[]> {
  const base = trimSlash(cfg.baseUrl || "https://api.football-data.org/v4");
  const now = Date.now();
  const j = await getJSON(
    `${base}/matches?dateFrom=${ymd(new Date(now - DAY))}&dateTo=${ymd(new Date(now + 2 * DAY))}`,
    { "X-Auth-Token": cfg.apiKey }
  );
  return (j.matches || []).map((m: any) => ({
    externalId: `fd:${m.id}`,
    home: { name: m.homeTeam?.shortName || m.homeTeam?.name || "؟", logo: m.homeTeam?.crest || "" },
    away: { name: m.awayTeam?.shortName || m.awayTeam?.name || "؟", logo: m.awayTeam?.crest || "" },
    homeScore: m.score?.fullTime?.home ?? null,
    awayScore: m.score?.fullTime?.away ?? null,
    status: mapFootballDataStatus(m.status),
    kickoff: new Date(m.utcDate).toISOString(),
    country: m.area?.name || "",
    competition: m.competition?.name || "",
    competitionId: String(m.competition?.id ?? m.competition?.code ?? ""),
    competitionLogo: m.competition?.emblem || "",
    minute: typeof m.minute === "number" ? m.minute : null,
  }));
}

/**
 * API مخصص: يجب أن يعيد مصفوفة أو {matches: [...]} بالحقول:
 * id, home(name|{name,logo}), away, homeLogo, awayLogo, homeScore, awayScore,
 * status(upcoming|live|finished), kickoff(ISO), channel, country, competition
 */
async function fetchCustom(cfg: ApiSettings): Promise<Normalized[]> {
  if (!cfg.baseUrl) throw new Error("أدخل رابط الـ API");
  const headers: Record<string, string> = { Accept: "application/json" };
  if (cfg.apiKey) {
    headers["Authorization"] = `Bearer ${cfg.apiKey}`;
    headers["x-api-key"] = cfg.apiKey;
  }
  const j = await getJSON(cfg.baseUrl, headers);
  const list: any[] = Array.isArray(j) ? j : j.matches || j.data || j.response || [];
  const team = (t: any, logo?: string) =>
    typeof t === "string" ? { name: t, logo: logo || "" } : { name: t?.name || "؟", logo: t?.logo || logo || "" };
  const st = (s: any): MatchStatus =>
    s === "live" || s === "finished" || s === "upcoming" ? s : mapApiFootballStatus(String(s || "NS").toUpperCase());
  return list.map((m, i) => ({
    externalId: `cu:${m.id ?? i}`,
    home: team(m.home ?? m.homeTeam, m.homeLogo),
    away: team(m.away ?? m.awayTeam, m.awayLogo),
    homeScore: m.homeScore ?? null,
    awayScore: m.awayScore ?? null,
    status: st(m.status),
    kickoff: new Date(m.kickoff ?? m.date ?? Date.now()).toISOString(),
    country: m.country || "",
    competition: m.competition || m.league || "",
    competitionLogo: m.competitionLogo || m.leagueLogo || "",
    minute: typeof m.minute === "number" ? m.minute : null,
    channel: m.channel || "",
  }));
}

export async function fetchFromProvider(cfg: ApiSettings): Promise<Normalized[]> {
  if (cfg.provider !== "custom" && !cfg.apiKey) throw new Error("أدخل مفتاح الـ API أولاً");
  switch (cfg.provider) {
    case "api-football":
      return fetchApiFootball(cfg);
    case "football-data":
      return fetchFootballData(cfg);
    default:
      return fetchCustom(cfg);
  }
}

export async function testConnection(cfg: ApiSettings): Promise<string> {
  if (cfg.provider === "api-football") {
    if (!cfg.apiKey) throw new Error("أدخل مفتاح الـ API أولاً");
    const base = trimSlash(cfg.baseUrl || "https://v3.football.api-sports.io");
    const j = await getJSON(`${base}/status`, { "x-apisports-key": cfg.apiKey });
    if (j.errors && Object.keys(j.errors).length) throw new Error(JSON.stringify(j.errors));
    const r = j.response || {};
    return `متصل ✓ — الحساب: ${r.account?.firstname ?? ""} | الطلبات اليوم: ${r.requests?.current ?? "?"}/${
      r.requests?.limit_day ?? "?"
    }`;
  }
  const list = await fetchFromProvider(cfg);
  return `متصل ✓ — تم العثور على ${list.length} مباراة`;
}

function passesFilter(n: Normalized, filter: string) {
  const terms = filter
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!terms.length) return true;
  const hay = [n.competition, n.country, n.competitionId].join(" ").toLowerCase();
  return terms.some((t) => (n.competitionId && n.competitionId === t) || hay.includes(t));
}

export async function syncMatches(): Promise<{ added: number; updated: number; total: number }> {
  const db = await readDB();
  const cfg = db.settings.api;
  let added = 0;
  let updated = 0;
  try {
    const list = (await fetchFromProvider(cfg)).filter((n) => passesFilter(n, cfg.filter || ""));
    for (const n of list) {
      const ex = db.matches.find((m) => m.externalId === n.externalId);
      if (ex) {
        if (ex.locked) continue;
        Object.assign(ex, {
          home: { name: n.home.name, logo: n.home.logo || ex.home.logo },
          away: { name: n.away.name, logo: n.away.logo || ex.away.logo },
          homeScore: n.homeScore,
          awayScore: n.awayScore,
          status: n.status,
          kickoff: n.kickoff,
          country: n.country || ex.country,
          competition: n.competition || ex.competition,
          competitionLogo: n.competitionLogo || ex.competitionLogo || "",
          minute: n.status === "live" ? (n.minute ?? null) : null,
          channel: ex.channel || n.channel || "",
        });
        updated++;
      } else {
        const m: Match = {
          id: uid("m"),
          externalId: n.externalId,
          home: n.home,
          away: n.away,
          homeScore: n.homeScore,
          awayScore: n.awayScore,
          status: n.status,
          kickoff: n.kickoff,
          channel: n.channel || "",
          country: n.country,
          competition: n.competition,
          competitionLogo: n.competitionLogo || "",
          minute: n.status === "live" ? (n.minute ?? null) : null,
          servers: [],
          coverage: { title: "", body: "", homeLineup: "", awayLineup: "", published: false },
          source: "api",
        };
        db.matches.push(m);
        added++;
      }
    }
    // تنظيف مباريات الـ API القديمة (أكثر من 3 أيام) التي لا تحتوي على محتوى مضاف
    const cutoff = Date.now() - 3 * DAY;
    db.matches = db.matches.filter(
      (m) =>
        !(m.source === "api" && !m.locked && new Date(m.kickoff).getTime() < cutoff && !m.servers.length && !m.coverage.published)
    );
    cfg.lastSync = new Date().toISOString();
    cfg.lastSyncMessage = `نجاح: أضيفت ${added} وحُدّثت ${updated}`;
    await writeDB(db);
    return { added, updated, total: list.length };
  } catch (e: any) {
    cfg.lastSync = new Date().toISOString();
    cfg.lastSyncMessage = `فشل: ${e?.message || e}`;
    await writeDB(db);
    throw e;
  }
}

/** مزامنة تلقائية عند انتهاء المدة المحددة */
export async function maybeAutoSync() {
  try {
    const db = await readDB();
    const cfg = db.settings.api;
    if (!cfg.autoSync || (!cfg.apiKey && cfg.provider !== "custom") || (cfg.provider === "custom" && !cfg.baseUrl)) return;
    const last = cfg.lastSync ? new Date(cfg.lastSync).getTime() : 0;
    if (Date.now() - last < Math.max(1, cfg.syncIntervalMinutes || 10) * 60000) return;
    await syncMatches();
  } catch {
    /* تجاهل أخطاء المزامنة التلقائية */
  }
}
