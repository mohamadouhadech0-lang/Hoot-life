import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readDB, updateDB, storageMode } from "@/lib/db";
import { safe } from "@/lib/http";
import type { AdPosition, ApiProvider, Settings } from "@/lib/types";
import { AD_POSITION_LABELS } from "@/lib/types";
import { sanitizeDayTabs } from "@/lib/dayTabs";
import { sanitizeNewsApi } from "@/lib/news";
import { sanitizePlayerTheme } from "@/lib/playerTheme";
import { sanitizeUi } from "@/lib/ui";
import { isValidLogo, normalizeHex, clampLogoSize, clampLogoWidth, DEFAULT_BRANDING, LOGO_MAX_LENGTH } from "@/lib/branding";

export const dynamic = "force-dynamic";

const PROVIDERS: ApiProvider[] = ["api-football", "football-data", "custom"];

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return safe(async () => {
    const db = await readDB();
    return NextResponse.json({ settings: db.settings, storageMode });
  });
}

export async function PUT(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const body = (await req.json().catch(() => ({}))) as Partial<Settings>;
  return safe(() => saveSettings(body));
}

async function saveSettings(body: Partial<Settings>) {
  // Validate branding before touching the database so a bad value gives a clear error instead of being dropped silently
  let branding: Settings["branding"] | null = null;
  if (body.branding && typeof body.branding === "object") {
    const b = body.branding;
    const logo = String(b.logo ?? "").trim();
    if (logo.length > LOGO_MAX_LENGTH) return NextResponse.json({ error: "صورة الشعار كبيرة جداً (الحد الأقصى ~300KB)" }, { status: 400 });
    if (!isValidLogo(logo)) return NextResponse.json({ error: "رابط الشعار غير صالح: استخدم رابط https أو مساراً يبدأ بـ / أو ارفع صورة" }, { status: 400 });
    const primaryColor = normalizeHex(String(b.primaryColor ?? ""));
    const accentColor = normalizeHex(String(b.accentColor ?? ""));
    if (!primaryColor || !accentColor) return NextResponse.json({ error: "لون غير صالح: استخدم صيغة ‎#RRGGBB" }, { status: 400 });
    const logoHeight = clampLogoSize(b.logoHeight) ?? DEFAULT_BRANDING.logoHeight;
    const logoWidth = clampLogoWidth(b.logoWidth) ?? DEFAULT_BRANDING.logoWidth;
    branding = { logo, primaryColor, accentColor, logoHeight, logoWidth };
  }
  const db = await updateDB((db) => {
    if (typeof body.siteName === "string" && body.siteName.trim()) db.settings.siteName = body.siteName.trim().slice(0, 80);
    if (branding) db.settings.branding = branding;
    if (body.dayTabs && typeof body.dayTabs === "object") db.settings.dayTabs = sanitizeDayTabs(body.dayTabs);
    if (body.api) {
      const a = body.api;
      db.settings.api = {
        ...db.settings.api,
        provider: PROVIDERS.includes(a.provider) ? a.provider : db.settings.api.provider,
        baseUrl: String(a.baseUrl ?? "").trim(),
        apiKey: String(a.apiKey ?? "").trim(),
        autoSync: Boolean(a.autoSync),
        syncIntervalMinutes: Math.max(1, Math.min(1440, Number(a.syncIntervalMinutes) || 10)),
        filter: String(a.filter ?? ""),
      };
    }
    if (body.newsApi && typeof body.newsApi === "object") {
      // lastSync / lastSyncMessage يحددها الخادم فقط
      db.settings.newsApi = sanitizeNewsApi({ ...body.newsApi, lastSync: undefined, lastSyncMessage: undefined }, db.settings.newsApi);
    }
    if (body.ui && typeof body.ui === "object") db.settings.ui = sanitizeUi(body.ui, db.settings.ui);
    if (body.playerTheme && typeof body.playerTheme === "object") {
      db.settings.playerTheme = sanitizePlayerTheme(body.playerTheme, db.settings.playerTheme);
    }
    if (Array.isArray(body.ads)) {
      db.settings.ads = db.settings.ads.map((old, i) => {
        const n = body.ads![i];
        if (!n) return old;
        return {
          id: old.id,
          name: String(n.name ?? old.name).slice(0, 80),
          code: String(n.code ?? ""),
          enabled: Boolean(n.enabled),
          position: (n.position in AD_POSITION_LABELS ? n.position : old.position) as AdPosition,
        };
      });
    }
  });
  return NextResponse.json({ settings: db.settings, storageMode });
}
