import "server-only";
import { NextResponse } from "next/server";

/** Converts any server error (database, Supabase, file system) into a clear JSON error instead of a raw 500 page. */
export function serverError(e: unknown) {
  const message = e instanceof Error ? e.message : String(e);
  console.error("[admin api]", message);
  return NextResponse.json({ error: "خطأ في الخادم / قاعدة البيانات: " + message }, { status: 500 });
}

/** Runs a route body and returns a JSON error if it throws. */
export async function safe(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    return serverError(e);
  }
}
