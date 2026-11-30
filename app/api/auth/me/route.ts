import { NextResponse } from "next/server";
import { getAdmin, authMode } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getAdmin();
  return NextResponse.json({ admin: email !== null, email, authMode });
}
