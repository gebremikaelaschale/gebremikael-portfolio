import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const allowedTables = new Set([
  "profile",
  "projects",
  "experience",
  "education",
  "certificates",
  "skills",
  "skill_categories",
  "prior_education",
  "messages",
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { resource } = await context.params;
  if (!allowedTables.has(resource)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  let query = supabase.from(resource).select("*");
  if (resource === "messages") {
    query = query.order("created_at", { ascending: false });
  } else if (resource !== "profile") {
    query = query.order("sort_order", { ascending: true });
  }
  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { resource } = await context.params;
  if (!allowedTables.has(resource)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (resource === "profile") {
    const row = { ...body, id: "main", updated_at: new Date().toISOString() };
    const { data, error } = await supabase
      .from(resource)
      .upsert(row)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
  }

  const row = { ...body, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from(resource).insert(row).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { resource } = await context.params;
  if (!allowedTables.has(resource)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!body?.id) {
    return NextResponse.json({ error: "An id is required" }, { status: 400 });
  }
  const { id, ...changes } = body;
  const { data, error } = await supabase
    .from(resource)
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) {
    return NextResponse.json(
      { error: "No record exists with that id. Use Add item to create a new record." },
      { status: 404 },
    );
  }
  return NextResponse.json({ data });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { resource } = await context.params;
  if (!allowedTables.has(resource)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.ids)) {
    return NextResponse.json({ error: "ids array is required" }, { status: 400 });
  }

  const errors = [];
  for (let index = 0; index < body.ids.length; index += 1) {
    const { error } = await supabase
      .from(resource)
      .update({ sort_order: index, updated_at: new Date().toISOString() })
      .eq("id", body.ids[index]);
    if (error) errors.push(error.message);
  }
  if (errors.length) {
    return NextResponse.json({ error: errors.join("; ") }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { resource } = await context.params;
  if (!allowedTables.has(resource)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!body?.id) {
    return NextResponse.json({ error: "An id is required" }, { status: 400 });
  }
  const { error } = await supabase.from(resource).delete().eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
