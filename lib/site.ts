import "server-only";
import { cache } from "react";
import { readDB } from "./db";
import { DEFAULT_BRANDING } from "./branding";
import { DEFAULT_UI, type UiSettings } from "./ui";
import type { Branding } from "./types";

/** One database read per page render (layout + page + metadata share it). Read-only use only. */
export const getDB = cache(readDB);

/** Public site identity. Never throws, so a database outage cannot take down the layout or the admin login. */
export const getSiteIdentity = cache(async (): Promise<{ siteName: string; branding: Branding; ui: UiSettings }> => {
  try {
    const db = await getDB();
    return { siteName: db.settings.siteName, branding: db.settings.branding, ui: db.settings.ui };
  } catch {
    return { siteName: "هوت لايف", branding: { ...DEFAULT_BRANDING }, ui: { ...DEFAULT_UI } };
  }
});
