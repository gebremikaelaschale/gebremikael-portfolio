import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const form = await request.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") || "uploads").replace(/[^a-zA-Z0-9-_]/g, "");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "A file is required" }, { status: 400 });
  }
  const target = String(form.get("target") ?? "");
  const isImage = file.type.startsWith("image/");
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (
    (target === "profile_image" || target === "photos") &&
    !isImage
  ) {
    return NextResponse.json(
      { error: "Photo uploads must be image files" },
      { status: 400 },
    );
  }
  if (
    ["logo", "gallery", "media_set"].includes(target) &&
    !isImage
  ) {
    return NextResponse.json(
      { error: "Image uploads must be image files" },
      { status: 400 },
    );
  }
  if (target === "cv_path" && !isPdf) {
    return NextResponse.json(
      { error: "CV uploads must be PDF files" },
      { status: 400 },
    );
  }
  if (target === "document" && !isPdf) {
    return NextResponse.json(
      { error: "Document uploads must be PDF files" },
      { status: 400 },
    );
  }
  if (target === "documents" && !isImage && !isPdf) {
    return NextResponse.json(
      { error: "Document uploads must be images or PDF files" },
      { status: 400 },
    );
  }
  if (folder === "projects" && !isImage) {
    return NextResponse.json(
      { error: "Project uploads must be image files" },
      { status: 400 },
    );
  }
  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: "Maximum file size is 20 MB" }, { status: 400 });
  }

  const extension = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    : "";
  const name = `${Date.now()}-${crypto.randomUUID()}${extension}`;
  const path = `${folder}/${name}`;
  const bytes = await file.arrayBuffer();
  const { error } = await supabase.storage
    .from("portfolio-media")
    .upload(path, bytes, {
      contentType: isPdf ? "application/pdf" : file.type || "application/octet-stream",
      upsert: false,
    });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
  return NextResponse.json({ path, url: data.publicUrl });
}

export async function DELETE(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  const path = String(body?.path ?? "");
  if (!path) {
    return NextResponse.json({ error: "A storage path is required" }, { status: 400 });
  }
  const { error } = await supabase.storage.from("portfolio-media").remove([path]);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
