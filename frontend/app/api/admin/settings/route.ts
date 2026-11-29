import { NextResponse } from "next/server";
import {
  getCurrentAdminUsername,
  isAdminSession,
  verifyAdminCredentials,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

function serviceUnavailable() {
  return NextResponse.json(
    { error: "Account settings are temporarily unavailable." },
    { status: 503 },
  );
}

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    return NextResponse.json({ username: await getCurrentAdminUsername() });
  } catch {
    return serviceUnavailable();
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const currentPassword = String(body?.currentPassword ?? "");
  const username = String(body?.username ?? "").trim();

  if (!currentPassword) {
    return NextResponse.json(
      { error: "Enter your current password." },
      { status: 400 },
    );
  }
  if (!username || username.length > 128 || /\s/.test(username)) {
    return NextResponse.json(
      { error: "Username must be 1–128 characters with no spaces." },
      { status: 400 },
    );
  }

  let currentUsername: string;
  let validCurrentPassword = false;
  try {
    currentUsername = await getCurrentAdminUsername();
    validCurrentPassword = await verifyAdminCredentials(
      currentUsername,
      currentPassword,
    );
  } catch {
    return serviceUnavailable();
  }
  if (!validCurrentPassword) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 401 },
    );
  }

  let supabase: ReturnType<typeof getSupabaseAdmin>;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    return serviceUnavailable();
  }
  if (!supabase) return serviceUnavailable();

  try {
    const { error } = await supabase.from("admin_credentials").upsert(
      {
        id: "main",
        username,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) return serviceUnavailable();
  } catch {
    return serviceUnavailable();
  }

  return NextResponse.json({ ok: true, username });
}
