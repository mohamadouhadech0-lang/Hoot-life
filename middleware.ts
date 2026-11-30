import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifyToken } from "@/lib/session";

/**
 * First line of defence for every /api/admin/* request:
 *  - rejects cross-site mutating requests (Origin must match Host)
 *  - rejects any request without a valid session for ADMIN_EMAIL
 * Each route handler also re-checks with requireAdmin() (defence in depth).
 */
export async function middleware(req: NextRequest) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) {
      return NextResponse.json({ error: "طلب مرفوض (مصدر غير موثوق)" }, { status: 403 });
    }
  }
  const email = await verifyToken(req.cookies.get(COOKIE)?.value);
  if (!email) {
    return NextResponse.json({ error: "غير مصرح: يلزم تسجيل الدخول بحساب المدير" }, { status: 401 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/api/admin/:path*"] };
