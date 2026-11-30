import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";
import { safe } from "@/lib/http";
import { sanitizeStandings } from "@/lib/validate";

export const dynamic = "force-dynamic";

// GET ?competition=… → جدول ترتيب بطولة واحدة
export async function GET(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const competition = new URL(req.url).searchParams.get("competition") || "";
  return safe(async () => {
    const db = await readDB();
    return NextResponse.json({ competition, rows: db.standings[competition] || [] });
  });
}

// PUT { competition, rows } → حفظ جدول الترتيب (يُطبَّق على كل مباريات البطولة)
export async function PUT(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const body = await req.json().catch(() => ({}));
  const competition = String(body.competition || "").trim().slice(0, 100);
  if (!competition) return NextResponse.json({ error: "حدّد اسم البطولة أولاً" }, { status: 400 });
  const rows = sanitizeStandings(body.rows);
  return safe(async () => {
    await updateDB((db) => {
      if (rows.length) db.standings[competition] = rows;
      else delete db.standings[competition];
    });
    return NextResponse.json({ competition, rows });
  });
}
