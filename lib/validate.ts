import type { Match, MatchStatus, StandingRow, StreamServer } from "./types";
import { QUALITIES } from "./types";

const int = (v: unknown) => Math.max(0, Math.min(999, Math.floor(Number(v)) || 0));

export function sanitizeStandings(rows: unknown): StandingRow[] {
  return (Array.isArray(rows) ? rows : [])
    .slice(0, 40)
    .map((r: any) => ({
      team: String(r?.team ?? "").trim().slice(0, 80),
      played: int(r?.played),
      won: int(r?.won),
      drawn: int(r?.drawn),
      lost: int(r?.lost),
      gf: int(r?.gf),
      ga: int(r?.ga),
    }))
    .filter((r) => r.team);
}

const str = (v: unknown, max = 500) => String(v ?? "").slice(0, max);
const score = (v: unknown) =>
  v === null || v === "" || v === undefined || isNaN(Number(v)) ? null : Math.max(0, Math.floor(Number(v)));

export function sanitizeMatch(b: any): Match {
  const status: MatchStatus = ["upcoming", "live", "finished"].includes(b.status) ? b.status : "upcoming";
  const k = new Date(b.kickoff);
  const servers: StreamServer[] = (Array.isArray(b.servers) ? b.servers : []).slice(0, 20).map((s: any, i: number) => ({
    id: str(s.id || `s${i + 1}`, 40),
    name: str(s.name || `سيرفر ${i + 1}`, 60),
    type: s.type === "url" || s.type === "video" ? s.type : "html",
    quality: QUALITIES.includes(s.quality) ? s.quality : "",
    content: str(s.content, 20000),
  }));
  const c = b.coverage || {};
  return {
    id: str(b.id, 80),
    externalId: b.externalId ? str(b.externalId, 80) : undefined,
    home: { name: str(b.home?.name, 80) || "الفريق المستضيف", logo: str(b.home?.logo, 2000) },
    away: { name: str(b.away?.name, 80) || "الفريق الضيف", logo: str(b.away?.logo, 2000) },
    homeScore: score(b.homeScore),
    awayScore: score(b.awayScore),
    status,
    kickoff: isNaN(k.getTime()) ? new Date().toISOString() : k.toISOString(),
    channel: str(b.channel, 100),
    country: str(b.country, 100),
    competition: str(b.competition, 100),
    competitionLogo: str(b.competitionLogo, 2000),
    minute: score(b.minute),
    servers,
    coverage: {
      title: str(c.title, 200),
      body: str(c.body, 100000),
      homeLineup: str(c.homeLineup, 3000),
      awayLineup: str(c.awayLineup, 3000),
      published: Boolean(c.published),
      updatedAt: new Date().toISOString(),
    },
    source: b.source === "api" ? "api" : "manual",
    locked: Boolean(b.locked),
  };
}
