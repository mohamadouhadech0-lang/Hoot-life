import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readDB, updateDB, uid } from "@/lib/db";
import { safe } from "@/lib/http";
import { sanitizeArticle } from "@/lib/news";

export const dynamic = "force-dynamic";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return safe(async () => {
    const db = await readDB();
    const news = [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return NextResponse.json({ news });
  });
}

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const body = await req.json().catch(() => ({}));
  return safe(async () => {
    const article = sanitizeArticle(body, { id: uid("n"), origin: "manual" });
    if (!article.title) return NextResponse.json({ error: "عنوان الخبر مطلوب" }, { status: 400 });
    await updateDB((db) => {
      db.news.push(article);
    });
    return NextResponse.json({ article });
  });
}
