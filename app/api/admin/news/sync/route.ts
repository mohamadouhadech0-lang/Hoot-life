import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { syncNews } from "@/lib/newsSync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const r = await syncNews();
    return NextResponse.json({ ok: true, message: `تمت المزامنة: ${r.total} خبر (جديد ${r.added}، محدّث ${r.updated})` });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: "فشلت المزامنة: " + (e?.message || e) });
  }
}
