import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  PRIOR_EDUCATION,
  PRIOR_EDUCATION_MEDIA,
} from "@/data/portfolio";

export async function POST() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 },
    );
  }

  const rows = PRIOR_EDUCATION.map((item, index) => ({
    id: item.id,
    title: item.title,
    institution: item.institution,
    location: item.location,
    media_set: PRIOR_EDUCATION_MEDIA[item.id] ?? null,
    sort_order: index,
  }));
  const { error } = await supabase
    .from("prior_education")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true });

  if (error) {
    return NextResponse.json(
      { error: `Could not restore earlier education: ${error.message}` },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, restored: rows.length });
}
