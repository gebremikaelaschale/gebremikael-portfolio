"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  BriefcaseBusiness,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Sun,
  Upload,
  UserRound,
  Award,
  Cpu,
  FolderKanban,
  LogOut,
  Settings,
  Plus,
  Save,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  type LucideIcon,
} from "lucide-react";
import ProjectMediaManager from "@/components/admin/ProjectMediaManager";
import AdminMediaCollection, {
  type AdminMediaEntry,
} from "@/components/admin/AdminMediaCollection";
import AdminProfileImageEditor from "@/components/admin/AdminProfileImageEditor";
import AdminAccountSettingsDialog from "@/components/admin/AdminAccountSettingsDialog";
import { useAdminConfirmation } from "@/components/admin/AdminConfirmDialog";
import {
  normalizeProjectGallery,
  type ProjectGalleryImage,
} from "@/data/projects";
import {
  normalizeEducationMedia,
  type EducationMediaItem,
} from "@/data/portfolio";

type ResourceKey =
  | "profile"
  | "projects"
  | "experience"
  | "education"
  | "certificates"
  | "skills"
  | "skill_categories"
  | "prior_education"
  | "messages";

const resources: Array<{ key: ResourceKey; label: string; icon: LucideIcon }> = [
  { key: "profile", label: "Profile", icon: UserRound },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "experience", label: "Experience", icon: BriefcaseBusiness },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "certificates", label: "Certificates", icon: Award },
  { key: "skills", label: "Skills", icon: Cpu },
  { key: "skill_categories", label: "Skill groups", icon: LayoutDashboard },
  { key: "prior_education", label: "Earlier education", icon: GraduationCap },
  { key: "messages", label: "Messages", icon: Mail },
];

const editableFields: Record<ResourceKey, string[]> = {
  profile: ["brand_initials","name","full_name","profile_image","role_label","hero_title_prefix","hero_headline","hero_summary","about_bio","professional_focus","location","email","phone","cv_path","github","linkedin","telegram","telegram_handle","languages","contact_items"],
  projects: ["id","title","subtitle","description","tech_stack","category","image","image_alt","gallery","highlights","live_url","github_url","featured","sort_order"],
  experience: ["id","type","organization","logo","branch","role","focus","period","duration","summary","responsibilities","photos","documents","sort_order"],
  education: ["id","degree","institution","college","department","period","location","cgpa","national_exit_exam","academic_journey","practical_skills","completion_status","medium_of_instruction","verification_context","academic_media","sort_order"],
  certificates: ["id","title","issuer","note","image","image_alt","gallery","document","sort_order"],
  skills: ["id","name","logo","category","role","practical_use","strengths","in_tech_stack_strip","experience_order","sort_order"],
  skill_categories: ["id","title","subtitle","sort_order"],
  prior_education: ["id","title","institution","location","media_set","sort_order"],
  messages: ["name","email","subject","message","is_read","created_at"],
};

const uploadTargets: Partial<Record<ResourceKey, string[]>> = {
  profile: ["cv_path"],
  experience: ["logo", "documents"],
  certificates: ["document"],
};

function stringifyValue(value: unknown) {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function parseValue(field: string, value: string) {
  if (["sort_order","experience_order"].includes(field)) return value === "" ? null : Number(value);
  if (["featured","in_tech_stack_strip","is_read"].includes(field)) return value === "true";
  if (field === "tech_stack") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      const parsed: unknown = JSON.parse(trimmed);
      if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
        throw new Error("Tech stack must be a list of strings.");
      }
      return parsed.map((item: string) => item.trim()).filter(Boolean);
    }
    return trimmed
      .split(/[,\r\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (["gallery","highlights","responsibilities","photos","documents","practical_skills","strengths","languages","contact_items","document","media_set","academic_media"].includes(field)) {
    if (!value.trim()) return field === "document" || field === "media_set" ? null : [];
    return JSON.parse(value);
  }
  return value;
}

function normalizeAdminMedia(value: unknown): AdminMediaEntry[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, index) => {
    if (typeof item === "string" && item.trim()) {
      const label = item.split("/").filter(Boolean).pop() || `Photo ${index + 1}`;
      return [
        {
          id: `media-${index}`,
          src: item,
          alt: label,
          label,
          kind: /\.pdf(?:$|[?#])/i.test(item) ? "document" as const : "photo" as const,
        },
      ];
    }
    if (!item || typeof item !== "object") return [];

    const media = item as Record<string, unknown>;
    const src = typeof media.src === "string" ? media.src : undefined;
    const label =
      (typeof media.filename === "string" && media.filename) ||
      (typeof media.caption === "string" && media.caption) ||
      (typeof media.title === "string" && media.title) ||
      `Attachment ${index + 1}`;

    return [
      {
        id:
          typeof media.id === "string" && media.id
            ? media.id
            : `media-${index}`,
        ...(src ? { src } : {}),
        alt: typeof media.alt === "string" ? media.alt : label,
        label,
        kind:
          media.kind === "document" ||
          (src ? /\.pdf(?:$|[?#])/i.test(src) : false)
            ? "document" as const
            : "photo" as const,
      },
    ];
  });
}

function toEducationMedia(items: AdminMediaEntry[]): EducationMediaItem[] {
  return items.map((item) => ({
    id: item.id,
    title: item.label,
    filename: item.label,
    ...(item.src ? { src: item.src } : {}),
    alt: item.alt,
    kind: item.kind ?? "photo",
  }));
}

function getExperiencePhotoItems(value: unknown): AdminMediaEntry[] {
  return normalizeAdminMedia(value).filter(
    (item) => item.kind !== "document" && Boolean(item.src),
  );
}

function toExperiencePhotos(items: AdminMediaEntry[]) {
  return items.flatMap((item) =>
    item.src
      ? [
          {
            id: item.id,
            title: item.label,
            filename: item.label,
            src: item.src,
            alt: item.alt,
          },
        ]
      : [],
  );
}

function getCertificateMediaItems(
  current: Record<string, unknown>,
): AdminMediaEntry[] {
  const image = typeof current.image === "string" ? current.image : "";
  const isPdf = /\.pdf(?:$|[?#])/i.test(image);
  const gallery = normalizeAdminMedia(current.gallery);
  return [
    ...(!image || isPdf
      ? []
      : [
          {
            id: "certificate-cover",
            src: image,
            alt:
              typeof current.image_alt === "string"
                ? current.image_alt
                : "Certificate image",
            label: "Certificate cover",
            kind: "photo" as const,
          },
        ]),
    ...gallery,
  ];
}

function updateCertificateMedia(
  current: Record<string, unknown>,
  items: AdminMediaEntry[],
) {
  const image = typeof current.image === "string" ? current.image : "";
  const keepPdfImage = /\.pdf(?:$|[?#])/i.test(image);
  const [cover, ...remaining] = items;
  const gallery = (keepPdfImage ? items : remaining).map((item) => ({
    id: item.id,
    src: item.src ?? "",
    alt: item.alt,
    caption: item.label,
    ...(item.kind === "document" ? { kind: "document" } : {}),
  }));

  return {
    ...current,
    image: keepPdfImage ? image : cover?.src ?? "",
    image_alt: keepPdfImage ? current.image_alt : cover?.alt ?? "",
    gallery,
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [active, setActive] = useState<ResourceKey>("profile");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(true);
  const [hasStagedMedia, setHasStagedMedia] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [uploadTarget, setUploadTarget] = useState("image");
  const {
    requestConfirmation,
    dialog: confirmationDialog,
  } = useAdminConfirmation();

  const load = useCallback(async (resource: ResourceKey) => {
    setBusy(true);
    setHasStagedMedia(false);
    setEditing(null);
    setIsCreating(false);
    setRows([]);
    try {
      const response = await fetch(`/api/admin/${resource}`);
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.error || `Could not load ${resource}.`);
      }
      setRows(Array.isArray(body?.data) ? body.data : []);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : `Could not load ${resource}. Try again.`,
      );
    } finally {
      setBusy(false);
    }
  }, [router]);

  function startEditing(row: Record<string, unknown>) {
    setHasStagedMedia(false);
    setIsCreating(false);
    if (active !== "projects") {
      setEditing(row);
      return;
    }

    const gallery = normalizeProjectGallery(row.gallery ?? row.images);
    const coverUrl = typeof row.image === "string" ? row.image.trim() : "";
    const [firstGalleryImage, ...remainingGallery] = gallery;
    setEditing({
      ...row,
      image: coverUrl || firstGalleryImage?.src || "",
      image_alt:
        (typeof row.image_alt === "string" && row.image_alt) ||
        firstGalleryImage?.alt ||
        "",
      gallery: coverUrl ? gallery : remainingGallery,
    });
  }

  function setProjectCover(index: number) {
    setEditing((current) => {
      if (!current) return current;
      const gallery = normalizeProjectGallery(current.gallery ?? current.images);
      const selected = gallery[index];
      if (!selected) return current;

      const previousCover =
        typeof current.image === "string" ? current.image.trim() : "";
      const nextGallery = gallery.filter((_, itemIndex) => itemIndex !== index);
      if (previousCover && previousCover !== selected.src) {
        nextGallery.unshift({
          id: crypto.randomUUID(),
          src: previousCover,
          alt:
            typeof current.image_alt === "string" ? current.image_alt : "",
          caption: "Previous cover",
        });
      }

      return {
        ...current,
        image: selected.src,
        image_alt:
          selected.alt ||
          `${String(current.title ?? "Project")} project image`,
        gallery: nextGallery,
      };
    });
  }

  function removeProjectCover() {
    setEditing((current) => {
      if (!current) return current;
      const [nextCover, ...remainingGallery] = normalizeProjectGallery(
        current.gallery ?? current.images,
      );
      return {
        ...current,
        image: nextCover?.src ?? "",
        image_alt: nextCover?.alt ?? "",
        gallery: remainingGallery,
      };
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadActiveResource() {
      try {
        const response = await fetch(`/api/admin/${active}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(body?.error || `Could not load ${active}.`);
        }
        setRows(Array.isArray(body?.data) ? body.data : []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setRows([]);
          setNotice(
            error instanceof Error
              ? error.message
              : `Could not load ${active}. Try again.`,
          );
        }
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }

    void loadActiveResource();
    return () => controller.abort();
  }, [active, router]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setNotice("");
    try {
      const form = new FormData(event.currentTarget);
      const payload: Record<string, unknown> = {};
      for (const field of editableFields[active]) {
        const raw = String(form.get(field) ?? "");
        try {
          payload[field] = parseValue(field, raw);
        } catch {
          setNotice(`Invalid value in ${field}.`);
          return;
        }
      }

      const response = await fetch(`/api/admin/${active}`, {
        method: isCreating ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setNotice(body?.error || "Save failed. Try again.");
        return;
      }

      setNotice("Saved successfully.");
      setHasStagedMedia(false);
      setEditing(null);
      await load(active);
    } catch {
      setNotice("Save failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function remove(id: unknown) {
    if (!id) return;
    const row = rows.find((item) => item.id === id);
    const label = String(
      row?.title ??
        row?.name ??
        row?.organization ??
        row?.institution ??
        row?.email ??
        id,
    );
    const resourceLabel =
      resources.find((item) => item.key === active)?.label.toLowerCase() ??
      "item";

    requestConfirmation(
      {
        title: "Delete item permanently?",
        description: `Delete "${label}" from ${resourceLabel}? This action cannot be undone.`,
      },
      async () => {
        setBusy(true);
        try {
          const response = await fetch(`/api/admin/${active}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          });
          const body = await response.json();
          if (!response.ok) {
            setNotice(body.error || "Delete failed.");
            return;
          }
          setNotice("Deleted.");
          await load(active);
        } catch {
          setNotice("Delete failed. Check your connection and try again.");
        } finally {
          setBusy(false);
        }
      },
    );
  }

  async function reorder(direction: -1 | 1, index: number) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const resource = active;
    const previousRows = rows;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/admin/${resource}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: next.map((row) => row.id) }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.error || "Could not save the new order.");
      }
    } catch (error) {
      if (active === resource) {
        setRows(previousRows);
        setNotice(
          error instanceof Error
            ? error.message
            : "Could not save the new order. Try again.",
        );
      }
    } finally {
      if (active === resource) setBusy(false);
    }
  }

  async function upload(file: File, folder: string, target: string) {
    setBusy(true);
    setNotice("");
    const resolvedTarget =
      folder === "certificates" &&
      target === "image" &&
      (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"))
        ? "document"
        : target;
    const form = new FormData();
    form.set("file", file);
    form.set("folder", folder);
    form.set("target", resolvedTarget);
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) {
        setNotice(body.error || "Upload failed.");
        return;
      }

      setEditing((current) => {
        if (!current) return current;
        if (resolvedTarget === "gallery") {
          const gallery = Array.isArray(current.gallery) ? current.gallery : [];
          return {
            ...current,
            gallery: [
              ...gallery,
              {
                id: crypto.randomUUID(),
                src: body.url,
                alt: `${String(current.title ?? "Project")} image`,
              },
            ],
          };
        }
        if (resolvedTarget === "photos") {
          const photos = Array.isArray(current.photos) ? current.photos : [];
          return {
            ...current,
            photos: [
              ...photos,
              {
                id: crypto.randomUUID(),
                title: file.name,
                filename: file.name,
                src: body.url,
                alt: file.name,
              },
            ],
          };
        }
        if (resolvedTarget === "documents") {
          const documents = Array.isArray(current.documents) ? current.documents : [];
          return {
            ...current,
            documents: [
              ...documents,
              {
                id: crypto.randomUUID(),
                title: file.name,
                filename: file.name,
                href: body.url,
                previewSrc: file.type === "application/pdf" ? body.url : undefined,
              },
            ],
          };
        }
        if (resolvedTarget === "document") {
          return {
            ...current,
            document: {
              href: body.url,
              label: file.name,
              filename: file.name,
            },
          };
        }
        if (resolvedTarget === "media_set") {
          const previous = current.media_set && typeof current.media_set === "object"
            ? current.media_set as Record<string, unknown>
            : {};
          const photos = Array.isArray(previous.photos) ? previous.photos : [];
          return {
            ...current,
            media_set: {
              buttonLabel: previous.buttonLabel ?? "View photos",
              dialogTitle: previous.dialogTitle ?? String(current.title ?? "Education photos"),
              photos: [
                ...photos,
                {
                  id: crypto.randomUUID(),
                  title: file.name,
                  filename: file.name,
                  src: body.url,
                  alt: file.name,
                  kind: file.type === "application/pdf" ? "document" : "photo",
                },
              ],
            },
          };
        }
        return { ...current, [resolvedTarget]: body.url };
      });
      setNotice(
        resolvedTarget !== target
          ? "PDF uploaded as a certificate document. Save changes to publish it."
          : "Upload complete. Save changes to publish it.",
      );
    } catch (error) {
      console.error("Media upload failed", error);
      setNotice("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadProjectPhotos(files: File[]) {
    if (!editing) return;
    setBusy(true);
    setNotice("");
    const uploaded: ProjectGalleryImage[] = [];

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not an image.`);
        }

        const form = new FormData();
        form.set("file", file);
        form.set("folder", "projects");
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: form,
        });
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body.error || `Could not upload ${file.name}.`);
        }

        uploaded.push({
          id: crypto.randomUUID(),
          src: body.url,
          alt: `${String(editing.title ?? "Project")} project image`,
          caption: file.name,
        });
      }

      setNotice(
        `${uploaded.length} photo${uploaded.length === 1 ? "" : "s"} uploaded. Save changes to publish.`,
      );
    } catch (error) {
      console.error("Project photo upload failed", error);
      const message =
        error instanceof Error ? error.message : "Project photo upload failed.";
      setNotice(
        uploaded.length
          ? `${uploaded.length} photo${uploaded.length === 1 ? "" : "s"} uploaded; ${message} Save changes to publish the uploaded photos.`
          : message,
      );
    } finally {
      if (uploaded.length) {
        setEditing((current) =>
          {
            if (!current) return current;
            const currentGallery = normalizeProjectGallery(
              current.gallery ?? current.images,
            );
            const hasCover =
              typeof current.image === "string" && current.image.trim();
            const newCover = hasCover ? undefined : uploaded[0];
            const additionalUploads = hasCover
              ? uploaded
              : uploaded.slice(1);
            return {
              ...current,
              ...(newCover
                ? {
                    image: newCover.src,
                    image_alt:
                      newCover.alt ||
                      `${String(current.title ?? "Project")} project image`,
                  }
                : {}),
              gallery: [...currentGallery, ...additionalUploads],
            };
          },
        );
      }
      setBusy(false);
    }
  }

  async function uploadMediaFiles(
    files: File[],
    folder: string,
    onUploaded: (items: AdminMediaEntry[]) => void,
  ) {
    setBusy(true);
    setNotice("");
    const uploaded: AdminMediaEntry[] = [];

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not an image.`);
        }

        const form = new FormData();
        form.set("file", file);
        form.set("folder", folder);
        form.set("target", "photos");
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: form,
        });
        const body = await response.json();
        if (!response.ok || typeof body.url !== "string") {
          throw new Error(body.error || `Could not upload ${file.name}.`);
        }

        uploaded.push({
          id: crypto.randomUUID(),
          src: body.url,
          alt: file.name,
          label: file.name,
          kind: "photo",
        });
      }

      setNotice(
        `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded. Save changes to publish.`,
      );
    } catch (error) {
      console.error("Portfolio image upload failed", error);
      const message =
        error instanceof Error ? error.message : "Image upload failed.";
      setNotice(
        uploaded.length
          ? `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded; ${message} Save changes to publish the uploaded images.`
          : message,
      );
    } finally {
      if (uploaded.length) onUploaded(uploaded);
      setBusy(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/admin/auth", { method: "DELETE" });
      if (!response.ok) {
        setNotice("Could not sign out. Try again.");
        return;
      }
      router.replace("/admin/login");
    } catch {
      setNotice("Could not sign out. Check your connection and try again.");
    }
  }

  async function toggleMessageRead() {
    if (!editing) return;
    setBusy(true);
    setNotice("");
    const next = { ...editing, is_read: !Boolean(editing.is_read) };
    try {
      const response = await fetch("/api/admin/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setNotice(body?.error || "Could not update message status.");
        return;
      }
      setNotice(`Message marked ${next.is_read ? "read" : "unread"}.`);
      await load(active);
    } catch {
      setNotice("Could not update message status. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function restoreDefaultSkills() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/restore-skills", {
        method: "POST",
      });
      const body = await response.json();
      if (!response.ok) {
        setNotice(body.error || "Could not restore the default skills.");
        return;
      }
      setNotice(
        `Restored ${body.skillsRestored} skills and ${body.skillGroupsRestored} skill groups. Existing records were left unchanged.`,
      );
      await load(active);
    } catch (error) {
      console.error("Could not restore default skills", error);
      setNotice("Could not restore default skills. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function restoreEarlierEducation() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/restore-education", {
        method: "POST",
      });
      const body = await response.json();
      if (!response.ok) {
        setNotice(body.error || "Could not restore earlier education.");
        return;
      }
      setNotice(
        `Restored ${body.restored} earlier-education records. Existing records were left unchanged.`,
      );
      await load(active);
    } catch (error) {
      console.error("Could not restore earlier education", error);
      setNotice("Could not restore earlier education. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function toggleTheme() {
    const root = document.documentElement;
    const dark = root.classList.contains("dark");
    root.classList.toggle("dark", !dark);
    root.classList.toggle("light", dark);
    root.style.colorScheme = dark ? "light" : "dark";
    localStorage.setItem("portfolio-theme", dark ? "light" : "dark");
  }

  const activeResource = resources.find((item) => item.key === active)!;
  const availableUploadTargets = uploadTargets[active] ?? [];
  const selectedUploadTarget = availableUploadTargets.includes(uploadTarget)
    ? uploadTarget
    : availableUploadTargets[0] ?? "";
  const certificatePdf =
    active === "certificates" &&
    typeof editing?.image === "string" &&
    /\.pdf(?:$|[?#])/i.test(editing.image)
      ? editing.image
      : "";
  const certificateDocument =
    editing?.document && typeof editing.document === "object"
      ? (editing.document as Record<string, unknown>)
      : null;

  return (
    <main className="min-h-dvh bg-page text-foreground">
      <aside className={`${menuOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex w-[15.5rem] flex-col border-r border-line bg-surface p-4 transition-transform lg:translate-x-0`}>
        <div className="flex h-14 items-center justify-between px-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">Gebre.dev</p>
            <p className="mt-1 font-bold">Admin dashboard</p>
          </div>
          <button onClick={() => setMenuOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line lg:hidden" aria-label="Close navigation"><X className="h-4 w-4" /></button>
        </div>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto" aria-label="Admin sections">
          {resources.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} onClick={() => {
                if (item.key !== active) {
                  setBusy(true);
                  setRows([]);
                  setNotice("");
                  setHasStagedMedia(false);
                }
                setActive(item.key);
                setMenuOpen(false);
              }} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${active === item.key ? "bg-accent-500/12 text-accent-700 dark:text-accent-300" : "text-muted-foreground hover:bg-surface-soft hover:text-foreground"}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />{item.label}
              </button>
            );
          })}
        </nav>
        <button onClick={logout} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-500/10 dark:text-red-300"><LogOut className="h-4 w-4" />Sign out</button>
      </aside>

      <div className="lg:pl-[15.5rem]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-page/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
            <div>
              <p className="text-xs text-muted-foreground">Dashboard</p>
              <h1 className="font-display text-lg font-bold">{activeResource.label}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="hidden min-h-10 items-center rounded-lg border border-line px-3 text-sm font-semibold hover:bg-surface-soft sm:inline-flex">View site</a>
            <button
              type="button"
              onClick={() => setChangePasswordOpen(true)}
              aria-label="Account settings"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line px-2 text-sm font-semibold sm:px-3"
            >
              <Settings aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Account settings</span>
            </button>
            <button onClick={toggleTheme} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line" aria-label="Toggle color theme"><Sun className="hidden h-4 w-4 dark:block" /><Moon className="h-4 w-4 dark:hidden" /></button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-4 sm:p-6">
          {notice && <div className="mb-4 rounded-xl border border-accent-500/30 bg-accent-500/10 px-4 py-3 text-sm">{notice}</div>}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="text-xl font-bold">{activeResource.label}</h2><p className="mt-1 text-sm text-muted-foreground"><span className="tabular-nums">{rows.length}</span> item{rows.length === 1 ? "" : "s"}</p></div>
            {active !== "messages" && <button onClick={() => {
              const profileExists = active === "profile" && rows.length > 0;
              setHasStagedMedia(false);
              setIsCreating(!profileExists);
              setEditing(
                profileExists
                  ? rows[0]
                  : active === "profile"
                    ? { id: "main" }
                    : active === "projects"
                      ? { gallery: [] }
                      : {},
              );
            }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 text-sm font-semibold text-[#03121c]"><Plus className="h-4 w-4" />Add item</button>}
          </div>

          {busy && <div className="mb-4 text-sm text-muted-foreground">Loading...</div>}

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]">
            <section className="section-card overflow-hidden">
              <div className="divide-y divide-line">
                {rows.map((row, index) => {
                  const title = String(row.title ?? row.name ?? row.organization ?? row.institution ?? row.email ?? row.id ?? "Item");
                  const subtitle = String(row.subtitle ?? row.role ?? row.category ?? row.subject ?? row.issuer ?? row.note ?? "");
                  const thumbnail = row.image ?? row.profile_image ?? row.logo;
                  return (
                    <article key={String(row.id ?? index)} className="p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        {typeof thumbnail === "string" &&
                          thumbnail.trim() &&
                          !/\.pdf(?:$|[?#])/i.test(thumbnail) && (
                          <Image
                            src={thumbnail}
                            alt=""
                            width={48}
                            height={48}
                            unoptimized
                            className="h-12 w-12 shrink-0 rounded-lg border border-line object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{title}</p>{subtitle && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{subtitle}</p>}</div>
                        {active === "messages" ? (
                          <button onClick={() => startEditing(row)} className="inline-flex h-10 items-center rounded-lg border border-line px-3 text-sm font-semibold">View</button>
                        ) : (
                          <div className="flex shrink-0 items-center gap-1">
                            <button onClick={() => void reorder(-1, index)} disabled={busy || index === 0} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                            <button onClick={() => void reorder(1, index)} disabled={busy || index === rows.length - 1} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex gap-2">
                        {active !== "messages" && <button onClick={() => startEditing(row)} className="inline-flex min-h-10 items-center rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 dark:text-accent-300">Edit</button>}
                        {active !== "profile" && <button onClick={() => remove(row.id)} disabled={busy} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-500/30 px-3 text-sm font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"><Trash2 className="h-4 w-4" />Delete</button>}
                      </div>
                    </article>
                  );
                })}
                {!rows.length && !busy && (
                  <div className="flex flex-col items-center gap-3 p-8 text-center">
                    <p className="text-sm text-muted-foreground">No records yet.</p>
                    {(active === "skills" || active === "skill_categories") && (
                      <button
                        type="button"
                        onClick={() => void restoreDefaultSkills()}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 dark:text-accent-300"
                      >
                        Restore default skills and groups
                      </button>
                    )}
                    {active === "prior_education" && (
                      <button
                        type="button"
                        onClick={() => void restoreEarlierEducation()}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 dark:text-accent-300"
                      >
                        Restore earlier education
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>

            {editing && (
              <section className="section-card h-fit p-4 sm:p-5">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="font-bold">{isCreating ? "New item" : "Edit item"}</h3>
                  <button onClick={() => { setHasStagedMedia(false); setEditing(null); setIsCreating(false); }} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line" aria-label="Close editor"><X className="h-4 w-4" /></button>
                </div>
                {availableUploadTargets.length > 0 && (
                  <div className="mb-5 space-y-3">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground" htmlFor="upload-target">Upload destination</label>
                    <select
                      id="upload-target"
                      value={selectedUploadTarget}
                      onChange={(event) => setUploadTarget(event.target.value)}
                      className="w-full rounded-xl border border-line bg-surface px-3 py-2.5"
                    >
                      {(uploadTargets[active] ?? []).map((field) => (
                        <option key={field} value={field}>{field.replaceAll("_", " ")}</option>
                      ))}
                    </select>
                    <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-accent-500/40 bg-accent-500/[0.05] p-4 text-center">
                      <Upload className="h-5 w-5 text-accent-500" />
                      <span className="mt-2 text-sm font-semibold">Upload to portfolio-media</span>
                      <span className="mt-1 text-xs text-muted-foreground">Upload first, then save changes to publish</span>
                      <input
                        type="file"
                        accept={
                          active === "certificates"
                            ? "application/pdf"
                            : selectedUploadTarget === "cv_path" ||
                                selectedUploadTarget === "document"
                              ? "application/pdf"
                              : selectedUploadTarget === "documents"
                                ? "application/pdf,image/*"
                              : "image/*"
                        }
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) void upload(file, active, selectedUploadTarget);
                          event.currentTarget.value = "";
                        }}
                      />
                    </label>
                  </div>
                )}
                <form onSubmit={save} className="space-y-4">
                  {active === "experience" && (
                    <>
                      <input
                        type="hidden"
                        name="photos"
                        value={JSON.stringify(
                          toExperiencePhotos(
                            getExperiencePhotoItems(editing.photos),
                          ),
                        )}
                      />
                      <AdminMediaCollection
                        key={`${active}:${String(editing.id ?? "new")}`}
                        title="Experience photos"
                        description="Choose photos to preview them, remove any selections you do not want, then upload and save the experience."
                        items={getExperiencePhotoItems(editing.photos)}
                        disabled={busy}
                        onStagedChange={setHasStagedMedia}
                        onChange={(items) =>
                          setEditing((current) =>
                            current
                              ? { ...current, photos: toExperiencePhotos(items) }
                              : current,
                          )
                        }
                        onUpload={(files) =>
                          uploadMediaFiles(files, "experience", (uploaded) =>
                            setEditing((current) =>
                              current
                                ? {
                                    ...current,
                                    photos: [
                                      ...toExperiencePhotos(
                                        getExperiencePhotoItems(current.photos),
                                      ),
                                      ...toExperiencePhotos(uploaded),
                                    ],
                                  }
                                : current,
                            ),
                          )
                        }
                      />
                    </>
                  )}
                  {active === "profile" && (
                    <>
                      <input
                        type="hidden"
                        name="profile_image"
                        value={
                          typeof editing.profile_image === "string"
                            ? editing.profile_image
                            : ""
                        }
                      />
                      <AdminProfileImageEditor
                        value={
                          typeof editing.profile_image === "string"
                            ? editing.profile_image
                            : ""
                        }
                        name={String(editing.name ?? "Profile")}
                        disabled={busy}
                        onChange={(value) =>
                          setEditing((current) =>
                            current ? { ...current, profile_image: value } : current,
                          )
                        }
                        onUpload={(file) => upload(file, "profile", "profile_image")}
                      />
                    </>
                  )}
                  {active === "education" && (
                    <>
                      <input
                        type="hidden"
                        name="academic_media"
                        value={JSON.stringify(
                          normalizeEducationMedia(editing.academic_media),
                        )}
                      />
                      <AdminMediaCollection
                        key={`${active}:${String(editing.id ?? "new")}`}
                        title="University academic media"
                        description="Attach certificates, transcripts, and other academic images to the full education details."
                        items={normalizeAdminMedia(editing.academic_media)}
                        disabled={busy}
                        onStagedChange={setHasStagedMedia}
                        onChange={(items) =>
                          setEditing((current) =>
                            current
                              ? { ...current, academic_media: toEducationMedia(items) }
                              : current,
                          )
                        }
                        onUpload={(files) =>
                          uploadMediaFiles(files, "education", (uploaded) =>
                            setEditing((current) =>
                              current
                                ? {
                                    ...current,
                                    academic_media: [
                                      ...normalizeEducationMedia(current.academic_media),
                                      ...toEducationMedia(uploaded),
                                    ],
                                  }
                                : current,
                            ),
                          )
                        }
                      />
                    </>
                  )}
                  {active === "prior_education" && (
                    <>
                      <input
                        type="hidden"
                        name="media_set"
                        value={JSON.stringify(editing.media_set ?? null)}
                      />
                      <AdminMediaCollection
                        key={`${active}:${String(editing.id ?? "new")}`}
                        title="Earlier education media"
                        description="Preview and manage every certificate or transcript attached to this education record."
                        items={normalizeAdminMedia(
                          editing.media_set &&
                            typeof editing.media_set === "object" &&
                            !Array.isArray(editing.media_set)
                            ? (editing.media_set as Record<string, unknown>).photos
                            : [],
                        )}
                        disabled={busy}
                        onStagedChange={setHasStagedMedia}
                        onChange={(items) =>
                          setEditing((current) => {
                            if (!current) return current;
                            const mediaSet =
                              current.media_set &&
                              typeof current.media_set === "object" &&
                              !Array.isArray(current.media_set)
                                ? (current.media_set as Record<string, unknown>)
                                : {};
                            return {
                              ...current,
                              media_set: {
                                buttonLabel:
                                  mediaSet.buttonLabel ?? "View photos",
                                dialogTitle:
                                  mediaSet.dialogTitle ??
                                  String(current.title ?? "Education photos"),
                                photos: toEducationMedia(items),
                              },
                            };
                          })
                        }
                        onUpload={(files) =>
                          uploadMediaFiles(files, "prior-education", (uploaded) =>
                            setEditing((current) => {
                              if (!current) return current;
                              const mediaSet =
                                current.media_set &&
                                typeof current.media_set === "object" &&
                                !Array.isArray(current.media_set)
                                  ? (current.media_set as Record<string, unknown>)
                                  : {};
                              return {
                                ...current,
                                media_set: {
                                  buttonLabel:
                                    mediaSet.buttonLabel ?? "View photos",
                                  dialogTitle:
                                    mediaSet.dialogTitle ??
                                    String(current.title ?? "Education photos"),
                                  photos: [
                                    ...normalizeEducationMedia(mediaSet.photos),
                                    ...toEducationMedia(uploaded),
                                  ],
                                },
                              };
                            }),
                          )
                        }
                      />
                    </>
                  )}
                  {active === "certificates" && (
                    <>
                      <input
                        type="hidden"
                        name="image"
                        value={typeof editing.image === "string" ? editing.image : ""}
                      />
                      <input
                        type="hidden"
                        name="image_alt"
                        value={
                          typeof editing.image_alt === "string"
                            ? editing.image_alt
                            : ""
                        }
                      />
                      <input
                        type="hidden"
                        name="gallery"
                        value={JSON.stringify(normalizeAdminMedia(editing.gallery).map((item) => ({
                          id: item.id,
                          src: item.src ?? "",
                          alt: item.alt,
                          caption: item.label,
                          ...(item.kind === "document"
                            ? { kind: "document" }
                            : {}),
                        })))}
                      />
                      <input
                        type="hidden"
                        name="document"
                        value={JSON.stringify(editing.document ?? null)}
                      />
                      {certificatePdf && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-soft p-3">
                          <a
                            href={certificatePdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-w-0 truncate text-sm font-semibold text-accent-700 underline dark:text-accent-300"
                          >
                            Open existing certificate PDF
                          </a>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              requestConfirmation(
                                {
                                  title: "Remove certificate PDF?",
                                  description:
                                    "Detach this PDF from the certificate record. The stored file will not be deleted.",
                                },
                                () =>
                                  setEditing((current) =>
                                    current
                                      ? { ...current, image: "", image_alt: "" }
                                      : current,
                                  ),
                              )
                            }
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove PDF
                          </button>
                        </div>
                      )}
                      {certificateDocument &&
                        typeof certificateDocument.href === "string" && (
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-soft p-3">
                            <a
                              href={certificateDocument.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-0 truncate text-sm font-semibold text-accent-700 underline dark:text-accent-300"
                            >
                              {typeof certificateDocument.label === "string"
                                ? certificateDocument.label
                                : "Certificate document"}
                            </a>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                requestConfirmation(
                                  {
                                    title: "Remove certificate document?",
                                    description: `Detach "${
                                      typeof certificateDocument.label === "string"
                                        ? certificateDocument.label
                                        : "Certificate document"
                                    }" from this record. The stored file will not be deleted.`,
                                  },
                                  () =>
                                    setEditing((current) =>
                                      current
                                        ? { ...current, document: null }
                                        : current,
                                    ),
                                )
                              }
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Remove document
                            </button>
                          </div>
                        )}
                      <AdminMediaCollection
                        key={`${active}:${String(editing.id ?? "new")}`}
                        title="Certificate images"
                        description="The first image is the public cover. Reorder photos to choose the cover and gallery sequence."
                        items={getCertificateMediaItems(editing)}
                        disabled={busy}
                        onStagedChange={setHasStagedMedia}
                        onChange={(items) =>
                          setEditing((current) =>
                            current ? updateCertificateMedia(current, items) : current,
                          )
                        }
                        onUpload={(files) =>
                          uploadMediaFiles(files, "certificates", (uploaded) =>
                            setEditing((current) =>
                              current
                                ? updateCertificateMedia(current, [
                                    ...getCertificateMediaItems(current),
                                    ...uploaded,
                                  ])
                                : current,
                            ),
                          )
                        }
                      />
                    </>
                  )}
                  {active === "projects" && (
                    <ProjectMediaManager
                      projectTitle={String(editing.title ?? "Project")}
                      coverUrl={typeof editing.image === "string" ? editing.image : ""}
                      coverAlt={typeof editing.image_alt === "string" ? editing.image_alt : ""}
                      gallery={normalizeProjectGallery(editing.gallery ?? editing.images)}
                      disabled={busy}
                      onCoverUrlChange={(value) =>
                        setEditing((current) =>
                          current
                            ? {
                                ...current,
                                image: value,
                                ...(value ? {} : { image_alt: "" }),
                              }
                            : current,
                        )
                      }
                      onCoverAltChange={(value) =>
                        setEditing((current) =>
                          current ? { ...current, image_alt: value } : current,
                        )
                      }
                      onRemoveCover={removeProjectCover}
                      onGalleryChange={(gallery) =>
                        setEditing((current) =>
                          current ? { ...current, gallery } : current,
                        )
                      }
                      onSetCover={setProjectCover}
                      onUpload={(files) => void uploadProjectPhotos(files)}
                    />
                  )}
                  {editableFields[active]
                    .filter(
                      (field) =>
                        (active !== "profile" || field !== "id") &&
                      (active !== "profile" || field !== "profile_image") &&
                      (active !== "experience" || field !== "photos") &&
                        (active !== "projects" ||
                          !["image", "image_alt", "gallery"].includes(field)) &&
                        (active !== "education" || field !== "academic_media") &&
                        (active !== "prior_education" || field !== "media_set") &&
                        (active !== "certificates" ||
                          !["image", "image_alt", "gallery", "document"].includes(field)),
                    )
                    .map((field) => {
                    const isBoolean = ["featured","in_tech_stack_strip","is_read"].includes(field);
                    const isJson = ["tech_stack","gallery","highlights","responsibilities","photos","documents","practical_skills","strengths","languages","contact_items","document","media_set"].includes(field);
                    const isLong = ["description","summary","about_bio","hero_summary","role","practical_use","note","message","verification_context"].includes(field);
                    const value = editing[field];
                    if (active === "messages" && field !== "is_read") {
                      return <div key={field}><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{field.replaceAll("_"," ")}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{stringifyValue(value)}</p></div>;
                    }
                    return (
                      <div key={field}>
                        <label htmlFor={`field-${field}`} className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{field.replaceAll("_"," ")}</label>
                        {isBoolean ? (
                          <select id={`field-${field}`} name={field} value={value === true ? "true" : "false"} onChange={(event) => setEditing({ ...editing, [field]: event.target.value === "true" })} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5"><option value="true">True</option><option value="false">False</option></select>
                        ) : isJson || isLong ? (
                          <>
                            <textarea id={`field-${field}`} name={field} rows={isJson ? 6 : 4} value={stringifyValue(value)} onChange={(event) => setEditing({ ...editing, [field]: event.target.value })} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-sm" />
                            {field === "tech_stack" && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Separate technologies with commas or new lines, or enter a JSON string array.
                              </p>
                            )}
                          </>
                        ) : (
                          <input id={`field-${field}`} name={field} value={stringifyValue(value)} onChange={(event) => setEditing({ ...editing, [field]: event.target.value })} disabled={field === "created_at"} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 disabled:opacity-60" />
                        )}
                      </div>
                    );
                    })}
                  {active === "messages" ? (
                    <button type="button" onClick={() => void toggleMessageRead()} disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-accent-500/40 px-4 text-sm font-semibold text-accent-700 disabled:opacity-50 dark:text-accent-300">
                      {busy ? "Updating..." : `Mark ${editing.is_read ? "unread" : "read"}`}
                    </button>
                  ) : (
                    <button disabled={busy || hasStagedMedia} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 font-semibold text-[#03121c] disabled:opacity-60"><Save className="h-4 w-4" />Save changes</button>
                  )}
                </form>
              </section>
            )}
          </div>
        </div>
      </div>
      {changePasswordOpen && (
        <AdminAccountSettingsDialog
          onClose={() => setChangePasswordOpen(false)}
        />
      )}
      {confirmationDialog}
    </main>
  );
}
