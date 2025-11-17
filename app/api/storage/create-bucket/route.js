import { NextResponse } from "next/server";

// Disabled endpoint (rollback). Bucket management should be done manually in
// Supabase Dashboard. This route intentionally returns 404.
export async function POST() {
  return NextResponse.json({ error: "Disabled" }, { status: 404 });
}
