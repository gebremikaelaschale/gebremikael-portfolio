import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { TECHNOLOGIES, TECHNOLOGY_GROUPS } from "@/data/technologies";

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

  const categoryRows = TECHNOLOGY_GROUPS.map((item, index) => ({
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    sort_order: index,
  }));
  const skillRows = TECHNOLOGIES.map((item, index) => ({
    id: item.id,
    name: item.name,
    logo: item.logo,
    category: item.category,
    role: item.role,
    practical_use: item.practicalUse,
    strengths: item.strengths,
    in_tech_stack_strip: item.inTechStackStrip,
    experience_order: item.experienceOrder ?? null,
    sort_order: index,
  }));

  const { error: categoriesError } = await supabase
    .from("skill_categories")
    .upsert(categoryRows, { onConflict: "id", ignoreDuplicates: true });
  if (categoriesError) {
    return NextResponse.json(
      { error: `Could not restore skill groups: ${categoriesError.message}` },
      { status: 500 },
    );
  }

  const { error: skillsError } = await supabase
    .from("skills")
    .upsert(skillRows, { onConflict: "id", ignoreDuplicates: true });
  if (skillsError) {
    return NextResponse.json(
      { error: `Could not restore skills: ${skillsError.message}` },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    skillGroupsRestored: categoryRows.length,
    skillsRestored: skillRows.length,
  });
}
