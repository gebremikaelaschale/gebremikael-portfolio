import { NextResponse } from "next/server";
import {
  getCurrentAdminUsername,
  isAdminSession,
  verifyAdminCredentials,
} from "@/lib/auth";
import { hashAdminPassword } from "@/lib/admin-password";
import { getAdminPasswordIssues } from "@/lib/password-policy";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const currentPassword = String(body?.currentPassword ?? "");
  const newPassword = String(body?.newPassword ?? "");
  const confirmation = String(body?.confirmation ?? "");
  const passwordIssues = getAdminPasswordIssues(newPassword);

  if (!currentPassword) {
    return NextResponse.json(
      { error: "Enter your current password." },
      { status: 400 },
    );
  }
  if (passwordIssues.length) {
    return NextResponse.json(
      { error: passwordIssues.join(" ") },
      { status: 400 },
    );
  }
  if (newPassword !== confirmation) {
    return NextResponse.json(
      { error: "The passwords do not match." },
      { status: 400 },
    );
  }
  if (newPassword === currentPassword) {
    return NextResponse.json(
      { error: "Choose a password different from your current password." },
      { status: 400 },
    );
  }

  let supabase: ReturnType<typeof getSupabaseAdmin>;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    return NextResponse.json(
      { error: "Password storage is temporarily unavailable." },
      { status: 503 },
    );
  }
  if (!supabase) {
    return NextResponse.json(
      { error: "Password storage is temporarily unavailable." },
      { status: 503 },
    );
  }

  let validCurrentPassword = false;
  try {
    validCurrentPassword = await verifyAdminCredentials(
      await getCurrentAdminUsername(),
      currentPassword,
    );
  } catch {
    return NextResponse.json(
      { error: "Password storage is temporarily unavailable." },
      { status: 503 },
    );
  }
  if (!validCurrentPassword) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 401 },
    );
  }

  try {
    const passwordHash = await hashAdminPassword(newPassword);
    const { error } = await supabase.from("admin_credentials").upsert(
      {
        id: "main",
        password_hash: passwordHash,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) {
      return NextResponse.json(
        { error: "Password storage is temporarily unavailable." },
        { status: 503 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Password storage is temporarily unavailable." },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}
