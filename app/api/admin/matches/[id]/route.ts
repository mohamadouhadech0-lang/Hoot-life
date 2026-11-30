import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { safe } from "@/lib/http";
import { sanitizeMatch } from "@/lib/validate";
import type { Match } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  return safe(async () => {
    let saved: Match | null = null;
    await updateDB((db) => {
      const i = db.matches.findIndex((m) => m.id === id);
      if (i === -1) return;
      const prev = db.matches[i];
      const next = sanitizeMatch({ ...prev, ...body, id, externalId: prev.externalId, source: prev.source });
      db.matches[i] = next;
      saved = next;
    });
    if (!saved) return NextResponse.json({ error: "المباراة غير موجودة" }, { status: 404 });
    return NextResponse.json({ match: saved });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  return safe(async () => {
    await updateDB((db) => {
      db.matches = db.matches.filter((m) => m.id !== id);
    });
    return NextResponse.json({ ok: true });
  });
}
