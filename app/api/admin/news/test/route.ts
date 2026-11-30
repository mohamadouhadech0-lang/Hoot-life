import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sanitizeNewsApi } from "@/lib/news";
import { testNews } from "@/lib/newsSync";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const cfg = sanitizeNewsApi(await req.json().catch(() => ({})));
  try {
    return NextResponse.json({ ok: true, message: await testNews(cfg) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: "فشل الاتصال: " + (e?.message || e) });
  }
}
