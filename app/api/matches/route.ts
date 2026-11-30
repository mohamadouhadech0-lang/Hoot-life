import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

// واجهة عامة للقراءة فقط (تُستخدم للتحديث الدوري للنتائج)
export async function GET() {
  const db = await readDB();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const matches = db.matches.map(({ servers, coverage, ...m }) => m);
  return NextResponse.json({ matches });
}
