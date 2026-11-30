import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/db";
import { safe } from "@/lib/http";
import { buildSeed } from "@/lib/seed";

// إعادة إنشاء المباريات التجريبية بتواريخ اليوم (مع الإبقاء على الإعدادات وباقي المباريات)
export async function POST() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return safe(async () => {
    const db = await readDB();
    const seed = buildSeed();
    db.matches = [...db.matches.filter((m) => !m.id.startsWith("demo-")), ...seed.matches];
    // استعادة جداول الترتيب التجريبية دون المساس بالجداول التي أضافها المدير
    db.standings = { ...seed.standings, ...db.standings };
    await writeDB(db);
    return NextResponse.json({ ok: true });
  });
}
