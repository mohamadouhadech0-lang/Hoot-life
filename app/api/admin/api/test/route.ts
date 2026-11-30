import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { testConnection } from "@/lib/sync";
import type { ApiSettings } from "@/lib/types";

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const cfg = (await req.json()) as ApiSettings;
  try {
    const message = await testConnection(cfg);
    return NextResponse.json({ ok: true, message });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: "فشل الاتصال: " + (e?.message || e) });
  }
}
