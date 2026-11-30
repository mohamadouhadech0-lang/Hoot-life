import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { safe } from "@/lib/http";
import { sanitizeArticle } from "@/lib/news";
import type { NewsArticle } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  return safe(async () => {
    let saved: NewsArticle | null = null;
    let invalid = false;
    await updateDB((db) => {
      const i = db.news.findIndex((a) => a.id === id);
      if (i === -1) return;
      const prev = db.news[i];
      // أي تعديل يدوي على خبر مجلوب يقفله حتى لا تكتب المزامنة فوقه
      const next = sanitizeArticle({ ...prev, ...body }, { id, origin: prev.origin, externalId: prev.externalId, locked: prev.origin === "api" ? true : undefined });
      if (!next.title) {
        invalid = true;
        return;
      }
      db.news[i] = next;
      saved = next;
    });
    if (invalid) return NextResponse.json({ error: "عنوان الخبر مطلوب" }, { status: 400 });
    if (!saved) return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
    return NextResponse.json({ article: saved });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  return safe(async () => {
    await updateDB((db) => {
      db.news = db.news.filter((a) => a.id !== id);
    });
    return NextResponse.json({ ok: true });
  });
}
