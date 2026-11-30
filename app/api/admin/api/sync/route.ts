import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { syncMatches } from "@/lib/sync";

export const maxDuration = 60;

export async function POST() {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const r = await syncMatches();
    return NextResponse.json({
      ok: true,
      message: `تم التحديث: ${r.total} مباراة (جديدة ${r.added}، محدّثة ${r.updated})`,
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: "فشل التحديث: " + (e?.message || e) });
  }
}
