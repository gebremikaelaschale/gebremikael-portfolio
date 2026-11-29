"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  FileImage,
  FileText,
  ImagePlus,
  Trash2,
  Upload,
} from "lucide-react";
import { useAdminConfirmation } from "@/components/admin/AdminConfirmDialog";

export interface AdminMediaEntry {
  id: string;
  src?: string;
  alt: string;
  label: string;
  kind?: "photo" | "document";
}

interface AdminMediaCollectionProps {
  title: string;
  description: string;
  items: AdminMediaEntry[];
  disabled: boolean;
  onChange: (items: AdminMediaEntry[]) => void;
  onStagedChange: (hasStagedImages: boolean) => void;
  onUpload: (files: File[]) => Promise<void>;
}

interface StagedImage {
  id: string;
  file: File;
  previewUrl: string;
}

function isSupportedMediaUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default function AdminMediaCollection({
  title,
  description,
  items,
  disabled,
  onChange,
  onStagedChange,
  onUpload,
}: AdminMediaCollectionProps) {
  const { requestConfirmation, dialog } = useAdminConfirmation();
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [stagedImages, setStagedImages] = useState<StagedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const objectUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      objectUrls.current.forEach((objectUrl) =>
        URL.revokeObjectURL(objectUrl),
      );
      objectUrls.current.clear();
    },
    [],
  );

  function revokePreview(previewUrl: string) {
    if (objectUrls.current.delete(previewUrl)) {
      URL.revokeObjectURL(previewUrl);
    }
  }

  async function uploadStagedImages() {
    if (disabled || isUploading || stagedImages.length === 0) return;

    setIsUploading(true);
    setUploadError("");
    try {
      await onUpload(stagedImages.map((item) => item.file));
      stagedImages.forEach((item) => revokePreview(item.previewUrl));
      setStagedImages([]);
      onStagedChange(false);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Could not upload selected images.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  function addUrl() {
    const src = url.trim();
    if (!isSupportedMediaUrl(src)) {
      setUrlError("Enter an HTTPS image URL or a site-relative path.");
      return;
    }
    if (items.some((item) => item.src === src)) {
      setUrlError("This image is already attached.");
      return;
    }

    const label = src.split("/").filter(Boolean).pop() || "Image URL";
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        src,
        alt: label,
        label,
        kind: "photo",
      },
    ]);
    setUrl("");
    setUrlError("");
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function removeStagedImage(item: StagedImage) {
    requestConfirmation(
      {
        title: "Remove selected photo?",
        description: `"${item.file.name}" will be removed from the upload selection. It has not been uploaded.`,
      },
      () => {
        revokePreview(item.previewUrl);
        const nextImages = stagedImages.filter(
          (candidate) => candidate.id !== item.id,
        );
        setStagedImages(nextImages);
        onStagedChange(nextImages.length > 0);
      },
    );
  }

  function clearStagedImages() {
    requestConfirmation(
      {
        title: "Clear selected photos?",
        description: `Remove all ${stagedImages.length} selected photos from the upload selection? They have not been uploaded.`,
      },
      () => {
        stagedImages.forEach((item) => revokePreview(item.previewUrl));
        setStagedImages([]);
        onStagedChange(false);
      },
    );
  }

  function removeAttachment(item: AdminMediaEntry, index: number) {
    const type = item.kind === "document" ? "document" : "photo";
    requestConfirmation(
      {
        title: `Remove ${type}?`,
        description: `"${item.label}" will be detached from this record. The stored media file will not be deleted.`,
      },
      () => onChange(items.filter((_, itemIndex) => itemIndex !== index)),
    );
  }

  return (
    <>
      <section className="space-y-4 rounded-xl border border-line bg-surface-soft/50 p-4">
      <div>
        <h4 className="font-semibold">{title}</h4>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {items.length} {items.length === 1 ? "attachment" : "attachments"} · Save
          changes to publish.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-accent-500/40 bg-accent-500/[0.05] p-4 text-center">
          <Upload className="h-5 w-5 text-accent-500" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold">Choose multiple images</span>
          <span className="mt-1 text-xs text-muted-foreground">
            Preview and remove selected files before uploading
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              const invalidFile = files.find((file) => !file.type.startsWith("image/"));
              if (invalidFile) {
                setUploadError(`${invalidFile.name} is not an image.`);
              } else if (files.length) {
                setUploadError("");
                const nextImages = [
                  ...stagedImages,
                  ...files.map((file) => {
                    const previewUrl = URL.createObjectURL(file);
                    objectUrls.current.add(previewUrl);
                    return {
                      id: crypto.randomUUID(),
                      file,
                      previewUrl,
                    };
                  }),
                ];
                setStagedImages(nextImages);
                onStagedChange(true);
              }
              event.currentTarget.value = "";
            }}
          />
        </label>

        <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
          <label
            htmlFor="attachment-image-url"
            className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Add image URL
          </label>
          <input
            id="attachment-image-url"
            type="text"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setUrlError("");
            }}
            placeholder="https://... or /images/..."
            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            disabled={disabled || !url.trim()}
            onClick={addUrl}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 disabled:opacity-50 dark:text-accent-300"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Add URL
          </button>
          {urlError && (
            <p className="text-xs text-red-600 dark:text-red-300">{urlError}</p>
          )}
        </div>
      </div>

      {stagedImages.length > 0 && (
        <div className="space-y-3 rounded-xl border border-accent-500/30 bg-accent-500/[0.04] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Selected photos ({stagedImages.length}) · not uploaded yet
            </p>
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={clearStagedImages}
              className="text-xs font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"
            >
              Clear selection
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {stagedImages.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="relative aspect-[4/3] bg-slate-950/5 dark:bg-black/20">
                  <Image
                    src={item.previewUrl}
                    alt={`${item.file.name} upload preview`}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 40vw, 90vw"
                    className="object-contain p-2"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <p className="min-w-0 truncate text-sm font-semibold">
                    {item.file.name}
                  </p>
                  <button
                    type="button"
                    disabled={disabled || isUploading}
                    onClick={() => removeStagedImage(item)}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          {uploadError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-300">
              {uploadError}
            </p>
          )}
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => void uploadStagedImages()}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent-500 px-4 text-sm font-semibold text-[#03121c] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {isUploading ? "Uploading..." : "Upload selected images"}
          </button>
        </div>
      )}

      {uploadError && stagedImages.length === 0 && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-300">
          {uploadError}
        </p>
      )}

      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => {
            const Icon = item.kind === "document" ? FileText : FileImage;
            return (
              <article
                key={`${item.id}-${index}`}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="relative flex aspect-[4/3] items-center justify-center bg-slate-950/5 dark:bg-black/20">
                  {item.src && item.kind !== "document" ? (
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      unoptimized
                      sizes="(min-width: 640px) 40vw, 90vw"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
                      <Icon className="h-8 w-8 text-accent-500" aria-hidden="true" />
                      <span className="text-sm">
                        {item.src ? "Document attachment" : "Preview unavailable"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-sm font-semibold">{item.label}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={disabled || index === 0}
                      onClick={() => moveItem(index, -1)}
                      aria-label={`Move ${item.label} earlier`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || index === items.length - 1}
                      onClick={() => moveItem(index, 1)}
                      aria-label={`Move ${item.label} later`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeAttachment(item, index)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 text-xs font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-3 py-5 text-center text-sm text-muted-foreground">
          No images attached yet.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Remove detaches an item from this record only; shared storage files are
        not deleted.
      </p>
      </section>
      {dialog}
    </>
  );
}
