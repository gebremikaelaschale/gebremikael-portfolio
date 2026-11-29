import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim();
  const subject = String(body?.subject ?? "").trim();
  const message = String(body?.message ?? "").trim();

  if (
    name.length < 2 ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    subject.length < 3 ||
    subject.length > 150 ||
    message.length < 10 ||
    message.length > 4000
  ) {
    return NextResponse.json({ error: "Invalid contact form submission" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Contact storage is not configured." },
      { status: 503 },
    );
  }
  try {
    const { error } = await supabase.from("messages").insert({
      name,
      email,
      subject,
      message,
      is_read: false,
    });
    if (error) {
      return NextResponse.json(
        { error: "Your message could not be saved. Please try again." },
        { status: 500 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Your message could not be saved. Please try again." },
      { status: 500 },
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.RESEND_FROM_EMAIL;
  if (resendKey && to && from) {
    try {
      const resend = new Resend(resendKey);
      const { error } = await resend.emails.send({
        from,
        to: [to],
        replyTo: email,
        subject: `Portfolio contact: ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      });
      if (error) console.error("Resend notification failed", error);
    } catch (error) {
      console.error("Resend notification failed", error);
    }
  }

  return NextResponse.json({ ok: true });
}
