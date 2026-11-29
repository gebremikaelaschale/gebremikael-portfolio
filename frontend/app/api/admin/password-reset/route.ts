import { NextResponse } from "next/server";
import { createHmac, randomInt } from "node:crypto";
import { Resend } from "resend";
import { getAdminResetSigningSecret } from "@/lib/auth";
import { hashAdminPassword } from "@/lib/admin-password";
import { getAdminPasswordIssues } from "@/lib/password-policy";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

function configuredAdminEmail() {
  const username = process.env.ADMIN_USERNAME ?? "";
  return (
    process.env.ADMIN_EMAIL ||
    process.env.CONTACT_TO_EMAIL ||
    (username.includes("@") ? username : "")
  )
    .trim()
    .toLowerCase();
}

function hashResetCode(email: string, code: string, secret: string) {
  return createHmac("sha256", secret)
    .update(`${email}\0${code}`)
    .digest("hex");
}

function serviceUnavailable() {
  return NextResponse.json(
    { error: "Password reset is temporarily unavailable. Try again later." },
    { status: 503 },
  );
}

async function invalidateChallenge(
  supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  codeHash: string,
) {
  try {
    const { error } = await supabase
      .from("admin_password_resets")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", "main")
      .eq("code_hash", codeHash)
      .is("consumed_at", null);
    return !error;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const action = body?.action;
  let supabase: ReturnType<typeof getSupabaseAdmin>;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    return serviceUnavailable();
  }
  const email = configuredAdminEmail();
  const signingSecret = getAdminResetSigningSecret();

  if (action === "request") {
    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!supabase || !email || !signingSecret || !resendKey || !from) {
      return serviceUnavailable();
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const codeHash = hashResetCode(email, code, signingSecret);

    try {
      const { data, error } = await supabase.rpc(
        "issue_admin_password_reset",
        { p_email: email, p_code_hash: codeHash },
      );
      if (error) return serviceUnavailable();
      if (data === "cooldown") {
        return NextResponse.json({
          ok: true,
          message: "If password reset is configured, a code will be sent to the admin email.",
        });
      }
      if (data !== "created") return serviceUnavailable();
    } catch {
      return serviceUnavailable();
    }

    try {
      const { error } = await new Resend(resendKey).emails.send({
        from,
        to: [email],
        subject: "Your portfolio admin password reset code",
        text: `Your password reset code is ${code}. It expires in 10 minutes and can be used once. If you did not request this, ignore this email.`,
        html: `<p>Your portfolio admin password reset code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes and can be used once. If you did not request this, ignore this email.</p>`,
      });

      if (error) {
        await invalidateChallenge(supabase, codeHash);
        return serviceUnavailable();
      }
    } catch {
      await invalidateChallenge(supabase, codeHash);
      return serviceUnavailable();
    }

    return NextResponse.json({
      ok: true,
      message: "If password reset is configured, a code will be sent to the admin email.",
    });
  }

  if (action === "reset") {
    const code = String(body?.code ?? "");
    const password = String(body?.password ?? "");
    const confirmation = String(body?.confirmation ?? "");
    const passwordIssues = getAdminPasswordIssues(password);
    if (passwordIssues.length) {
      return NextResponse.json(
        { error: passwordIssues.join(" ") },
        { status: 400 },
      );
    }
    if (password !== confirmation) {
      return NextResponse.json(
        { error: "The passwords do not match." },
        { status: 400 },
      );
    }
    if (!supabase || !email || !signingSecret) return serviceUnavailable();

    try {
      const passwordHash = await hashAdminPassword(password);
      const candidate = /^\d{6}$/.test(code) ? code : "invalid-code";
      const { data, error } = await supabase.rpc(
        "complete_admin_password_reset",
        {
          p_email: email,
          p_code_hash: hashResetCode(email, candidate, signingSecret),
          p_password_hash: passwordHash,
        },
      );
      if (error) return serviceUnavailable();
      if (data !== true) {
        return NextResponse.json(
          { error: "The code is invalid, expired, or has already been used." },
          { status: 400 },
        );
      }
    } catch {
      return serviceUnavailable();
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}
