"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2, Upload } from "lucide-react";
import type { ProjectGalleryImage } from "@/data/projects";
import { useAdminConfirmation } from "@/components/admin/AdminConfirmDialog";

interface ProjectMediaManagerProps {
  projectTitle: string;
  coverUrl: string;
  coverAlt: string;
  gallery: ProjectGalleryImage[];
  disabled: boolean;
  onCoverUrlChange: (value: string) => void;
  onCoverAltChange: (value: string) => void;
  onRemoveCover: () => void;
  onGalleryChange: (gallery: ProjectGalleryImage[]) => void;
  onSetCover: (index: number) => void;
  onUpload: (files: File[]) => void;
}

function isSupportedImageUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function getImageLabel(value: string) {
  try {
    const filename = new URL(value, window.location.origin).pathname
      .split("/")
      .filter(Boolean)
      .pop();
    return filename ? decodeURIComponent(filename) : "Project photo";
  } catch {
    return "Project photo";
  }
}

export default function ProjectMediaManager({
  projectTitle,
  coverUrl,
  coverAlt,
  gallery,
  disabled,
  onCoverUrlChange,
  onCoverAltChange,
  onRemoveCover,
  onGalleryChange,
  onSetCover,
  onUpload,
}: ProjectMediaManagerProps) {
  const { requestConfirmation, dialog } = useAdminConfirmation();
  const [photoUrl, setPhotoUrl] = useState("");
  const [urlError, setUrlError] = useState("");

  function addPhotoUrl() {
    const url = photoUrl.trim();
    if (!isSupportedImageUrl(url)) {
      setUrlError("Enter an HTTPS image URL or a site-relative path.");
      return;
    }
    if (url === coverUrl || gallery.some((image) => image.src === url)) {
      setUrlError("This photo is already attached to the project.");
      return;
    }

    if (!coverUrl && gallery.length === 0) {
      onCoverUrlChange(url);
      onCoverAltChange(`${projectTitle} project image`);
      setPhotoUrl("");
      setUrlError("");
      return;
    }

    onGalleryChange([
      ...gallery,
      {
        id: crypto.randomUUID(),
        src: url,
        alt: `${projectTitle} project image`,
        caption: getImageLabel(url),
      },
    ]);
    setPhotoUrl("");
    setUrlError("");
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    const next = [...gallery];
    [next[index], next[target]] = [next[target], next[index]];
    onGalleryChange(next);
  }

  function requestRemoveCover() {
    requestConfirmation(
      {
        title: "Remove project cover?",
        description: `Remove "${getImageLabel(coverUrl)}" from this project? ${
          gallery.length
            ? "The first gallery photo will become the cover."
            : "The project will have no cover photo."
        } The stored media file will not be deleted.`,
      },
      onRemoveCover,
    );
  }

  function requestRemoveGalleryPhoto(image: ProjectGalleryImage, index: number) {
    requestConfirmation(
      {
        title: "Remove project photo?",
        description: `"${image.caption || getImageLabel(image.src) || `Photo ${index + 1}`}" will be detached from this project. The stored media file will not be deleted.`,
      },
      () =>
        onGalleryChange(
          gallery.filter((_, itemIndex) => itemIndex !== index),
        ),
    );
  }

  return (
    <>
      <section className="mb-5 space-y-4 rounded-xl border border-line bg-surface-soft/50 p-4">
      <div>
        <h4 className="font-semibold">Project photos</h4>
        <p className="mt-1 text-xs text-muted-foreground">
          The cover appears first in the public project card and gallery. Save
          changes to publish updates.
        </p>
      </div>

      <div className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Cover photo URL
          <input
            value={coverUrl}
            onChange={(event) => onCoverUrlChange(event.target.value)}
            placeholder="https://... or /images/project.jpg"
            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal normal-case tracking-normal text-foreground"
          />
        </label>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Cover photo description
          <input
            value={coverAlt}
            onChange={(event) => onCoverAltChange(event.target.value)}
            placeholder="Describe the project cover"
            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal normal-case tracking-normal text-foreground"
          />
        </label>
      </div>
      <input type="hidden" name="image" value={coverUrl} />
      <input type="hidden" name="image_alt" value={coverAlt} />
      <input type="hidden" name="gallery" value={JSON.stringify(gallery)} />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-accent-500/40 bg-accent-500/[0.05] p-4 text-center">
          <Upload className="h-5 w-5 text-accent-500" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold">Upload multiple photos</span>
          <span className="mt-1 text-xs text-muted-foreground">
            Saved to portfolio-media; save the project to publish
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              if (files.length) onUpload(files);
              event.currentTarget.value = "";
            }}
          />
        </label>

        <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
          <label
            htmlFor="project-photo-url"
            className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Add photo URL
          </label>
          <input
            id="project-photo-url"
            type="url"
            value={photoUrl}
            onChange={(event) => {
              setPhotoUrl(event.target.value);
              setUrlError("");
            }}
            placeholder="https://..."
            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            disabled={disabled || !photoUrl.trim()}
            onClick={addPhotoUrl}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 disabled:opacity-50 dark:text-accent-300"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Add URL to gallery
          </button>
          {urlError && <p className="text-xs text-red-600 dark:text-red-300">{urlError}</p>}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {coverUrl && (
          <article className="overflow-hidden rounded-xl border border-accent-500/40 bg-surface">
            <div className="relative aspect-[16/10] bg-surface-soft">
              <Image
                src={coverUrl}
                alt={coverAlt || ""}
                fill
                unoptimized
                sizes="(min-width: 640px) 40vw, 90vw"
                className="object-cover"
              />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-bold text-[#03121c]">
                <Star className="h-3 w-3" aria-hidden="true" />
                Cover
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <p className="min-w-0 truncate text-sm font-medium">
                {getImageLabel(coverUrl)}
              </p>
              <button
                type="button"
                disabled={disabled}
                onClick={requestRemoveCover}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </article>
        )}

        {gallery.map((image, index) => (
          <article
            key={`${image.id}-${index}`}
            className="overflow-hidden rounded-xl border border-line bg-surface"
          >
            <div className="relative aspect-[16/10] bg-surface-soft">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                unoptimized
                sizes="(min-width: 640px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-3">
              <p className="truncate text-sm font-medium">
                {image.caption || `Photo ${index + 1}`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSetCover(index)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-accent-500/40 px-2.5 text-xs font-semibold text-accent-700 disabled:opacity-50 dark:text-accent-300"
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  Set as cover
                </button>
                <button
                  type="button"
                  disabled={disabled || index === 0}
                  onClick={() => movePhoto(index, -1)}
                  aria-label={`Move photo ${index + 1} earlier`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={disabled || index === gallery.length - 1}
                  onClick={() => movePhoto(index, 1)}
                  aria-label={`Move photo ${index + 1} later`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => requestRemoveGalleryPhoto(image, index)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!coverUrl && gallery.length === 0 && (
        <p className="rounded-lg border border-dashed border-line px-3 py-5 text-center text-sm text-muted-foreground">
          No photos attached yet.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Remove detaches the photo from this project only; stored media is not
        deleted because it may be shared elsewhere.
      </p>
      </section>
      {dialog}
    </>
  );
}
