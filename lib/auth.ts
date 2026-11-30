import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, MAX_AGE, adminEmail, isAdminEmail, safeEqual, verifyToken } from "./session";

export { COOKIE, createToken, adminEmail, isAdminEmail } from "./session";

const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || "").trim();
const SUPA_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPA_ANON = (process.env.SUPABASE_ANON_KEY || "").trim();

/** Supabase Auth is used for login when SUPABASE_URL + SUPABASE_ANON_KEY are set. */
export const authMode: "supabase" | "password" = SUPA_URL && SUPA_ANON ? "supabase" : "password";

/**
 * Validates email + password. The email is checked against ADMIN_EMAIL first,
 * so no other account can ever obtain a session, even if it exists in Supabase.
 */
export async function authenticate(email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isAdminEmail(email)) {
    return { ok: false, error: "هذا البريد الإلكتروني غير مصرّح له بالدخول إلى لوحة التحكم." };
  }
  if (authMode === "supabase") {
    const r = await supabaseSignIn(email, password);
    if (r === "ok") return { ok: true };
    if (r === "wrong-account") return { ok: false, error: "هذا الحساب غير مصرّح له." };
    // Supabase rejected the password or was unreachable → fall back to ADMIN_PASSWORD (same admin email only)
  }
  if (ADMIN_PASSWORD && safeEqual(String(password), ADMIN_PASSWORD)) return { ok: true };
  return { ok: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
}

/** Equivalent of supabase.auth.signInWithPassword() via the Auth REST API (no SDK needed). */
async function supabaseSignIn(email: string, password: string): Promise<"ok" | "invalid" | "wrong-account" | "unreachable"> {
  try {
    const res = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: SUPA_ANON, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return "invalid";
    const data = await res.json().catch(() => ({}));
    // Re-check the email Supabase actually authenticated
    return isAdminEmail(data?.user?.email) ? "ok" : "wrong-account";
  } catch {
    console.error("[auth] Supabase Auth unreachable, falling back to ADMIN_PASSWORD");
    return "unreachable";
  }
}

/** Returns the authenticated admin email, or null. */
export async function getAdmin() {
  const c = await cookies();
  return verifyToken(c.get(COOKIE)?.value);
}

export async function isAdmin() {
  return (await getAdmin()) !== null;
}

/** Returns a 401 response if the caller is not the admin email, or null when authorized. */
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "غير مصرح: هذه العملية مقصورة على حساب المدير" }, { status: 401 });
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
