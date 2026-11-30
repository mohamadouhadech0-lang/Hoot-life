/**
 * Session tokens bound to the admin email. Uses Web Crypto so it works in both
 * the Edge runtime (middleware) and Node.js (route handlers).
 * Token format: base64url(email).expiryMs.hmacHex
 */

export const COOKIE = "hl_admin";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function adminEmail() {
  return (process.env.ADMIN_EMAIL || "mohamadouhadech0@gmail.com").trim().toLowerCase();
}

function secret() {
  // Prefer ADMIN_SECRET. Fallback is deterministic (Edge middleware and Node routes must agree) and
  // derived from private values only — set ADMIN_SECRET in production.
  return process.env.ADMIN_SECRET || `hoot-life:${adminEmail()}:${process.env.ADMIN_PASSWORD || ""}`;
}

const enc = new TextEncoder();

function b64url(s: string) {
  const bytes = enc.encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unb64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function hmac(payload: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isAdminEmail(email: unknown) {
  return typeof email === "string" && safeEqual(email.trim().toLowerCase(), adminEmail());
}

export async function createToken(email: string) {
  const payload = `${b64url(email.trim().toLowerCase())}.${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${await hmac(payload)}`;
}

/** Returns the session email if the token is valid, unexpired AND belongs to ADMIN_EMAIL; otherwise null. */
export async function verifyToken(token?: string | null): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [e, exp, sig] = parts;
  if (!safeEqual(sig, await hmac(`${e}.${exp}`))) return null;
  if (!(Number(exp) > Date.now())) return null;
  let email: string;
  try {
    email = unb64url(e);
  } catch {
    return null;
  }
  return isAdminEmail(email) ? email : null;
}
