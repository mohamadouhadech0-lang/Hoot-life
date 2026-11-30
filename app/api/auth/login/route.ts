import { NextResponse } from "next/server";
import { authenticate, createToken, COOKIE, cookieOptions } from "@/lib/auth";

// Simple in-memory brute-force throttle (per server instance)
const attempts = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) {
    return NextResponse.json({ error: "محاولات كثيرة. حاول مجدداً بعد بضع دقائق." }, { status: 429 });
  }

  const { email = "", password = "" } = await req.json().catch(() => ({}));
  const result = await authenticate(String(email), String(password));

  if (!result.ok) {
    const n = (a?.n || 0) + 1;
    attempts.set(ip, { n, until: n >= 5 ? Date.now() + 5 * 60000 : 0 });
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await createToken(String(email)), cookieOptions);
  return res;
}
