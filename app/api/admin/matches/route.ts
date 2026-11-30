import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readDB, updateDB, uid } from "@/lib/db";
import { safe } from "@/lib/http";
import { sanitizeMatch } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return safe(async () => {
    const db = await readDB();
    return NextResponse.json({ matches: db.matches });
  });
}

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const body = await req.json().catch(() => ({}));
  return safe(async () => {
    const match = sanitizeMatch({ ...body, id: uid("m"), source: "manual" });
    await updateDB((db) => {
      db.matches.push(match);
    });
    return NextResponse.json({ match });
  });
}
