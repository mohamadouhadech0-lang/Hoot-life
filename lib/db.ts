import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { buildSeed } from "./seed";
import { sanitizeBranding } from "./branding";
import { sanitizeDayTabs } from "./dayTabs";
import { sanitizeNewsApi } from "./news";
import { sanitizePlayerTheme } from "./playerTheme";
import { sanitizeUi } from "./ui";
import type { DB } from "./types";

/**
 * Storage layer:
 * - SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set → single row (id = 'main') in table public.app_state
 *   (id text primary key, data jsonb, updated_at timestamptz). Persistent on Vercel.
 * - Otherwise → local JSON file data/db.json (on Vercel: /tmp, which is NOT persistent).
 */

const SUPA_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPA_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const useSupabase = Boolean(SUPA_URL && SUPA_KEY);
const TABLE = "app_state";
const ROW_ID = "main";
const TIMEOUT_MS = 10000;

const FILE = process.env.VERCEL ? path.join("/tmp", "hoot-db.json") : path.join(process.cwd(), "data", "db.json");

export const storageMode = useSupabase ? "supabase" : process.env.VERCEL ? "tmp" : "file";

export class DBError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DBError";
  }
}

function normalize(db: DB): DB {
  const seed = buildSeed();
  db.settings = { ...seed.settings, ...db.settings, api: { ...seed.settings.api, ...(db.settings?.api || {}) } };
  db.settings.branding = sanitizeBranding(db.settings.branding, seed.settings.branding);
  db.settings.dayTabs = sanitizeDayTabs(db.settings.dayTabs);
  if (!Array.isArray(db.settings.ads) || db.settings.ads.length !== 5) {
    const ads = Array.isArray(db.settings.ads) ? db.settings.ads : [];
    db.settings.ads = seed.settings.ads.map((a, i) => ads[i] || a);
  }
  db.settings.newsApi = sanitizeNewsApi(db.settings.newsApi);
  db.settings.playerTheme = sanitizePlayerTheme(db.settings.playerTheme);
  db.settings.ui = sanitizeUi(db.settings.ui);
  db.matches = Array.isArray(db.matches) ? db.matches : [];
  db.news = Array.isArray(db.news) ? db.news : [];
  // Databases created before standings existed get the demo standings
  if (!db.standings || typeof db.standings !== "object") db.standings = seed.standings;
  return db;
}

async function supaFetch(p: string, init?: RequestInit) {
  try {
    return await fetch(`${SUPA_URL}/rest/v1/${p}`, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        apikey: SUPA_KEY,
        Authorization: `Bearer ${SUPA_KEY}`,
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
  } catch (e: any) {
    const reason = e?.name === "TimeoutError" ? `timed out after ${TIMEOUT_MS / 1000}s` : e?.message || String(e);
    throw new DBError(`Cannot reach Supabase (${reason}). Check SUPABASE_URL.`);
  }
}

async function supaError(action: string, res: Response) {
  const body = (await res.text()).slice(0, 300);
  let hint = "";
  if (res.status === 401 || res.status === 403) hint = " — check that SUPABASE_SERVICE_ROLE_KEY is the service_role key (not the anon key).";
  else if (res.status === 404 || /relation .* does not exist|42P01/.test(body)) hint = " — table app_state not found: run supabase.sql in the SQL Editor.";
  return new DBError(`Supabase ${action} failed (HTTP ${res.status})${hint} ${body}`);
}

export async function readDB(): Promise<DB> {
  if (useSupabase) {
    const res = await supaFetch(`${TABLE}?id=eq.${ROW_ID}&select=data`);
    if (!res.ok) throw await supaError("read", res);
    const rows = (await res.json()) as { data: DB }[];
    if (rows.length && rows[0].data) return normalize(rows[0].data);
    // First run: create the row with demo data
    const seed = buildSeed();
    await writeDB(seed);
    return seed;
  }

  let txt: string;
  try {
    txt = await fs.readFile(FILE, "utf8");
  } catch (e: any) {
    if (e?.code !== "ENOENT") throw new DBError(`Cannot read ${FILE}: ${e?.message || e}`);
    // First run: no file yet → create it with demo data
    const seed = buildSeed();
    await writeDB(seed);
    return seed;
  }
  try {
    return normalize(JSON.parse(txt));
  } catch {
    // Never overwrite a damaged file silently — the admin's data may be recoverable
    throw new DBError(`${FILE} is not valid JSON. Fix or delete it (a new demo file is created when it is missing).`);
  }
}

export async function writeDB(db: DB): Promise<void> {
  if (useSupabase) {
    // Upsert on the primary key "id"
    const res = await supaFetch(`${TABLE}?on_conflict=id`, {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ id: ROW_ID, data: db, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw await supaError("write", res);
    return;
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export async function updateDB(fn: (db: DB) => void | Promise<void>): Promise<DB> {
  const db = await readDB();
  await fn(db);
  await writeDB(db);
  return db;
}

export function uid(prefix = "m") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
