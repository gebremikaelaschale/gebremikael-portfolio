"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Code2, Trash2, Upload } from "lucide-react";
import { useAdminConfirmation } from "@/components/admin/AdminConfirmDialog";

interface AdminProfileImageEditorProps {
  value: string;
  name: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onUpload: (file: File) => Promise<void>;
}

export default function AdminProfileImageEditor({
  value,
  name,
  disabled,
  onChange,
  onUpload,
}: AdminProfileImageEditorProps) {
  const { requestConfirmation, dialog } = useAdminConfirmation();
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const src = uploadPreview ?? value.trim();

  useEffect(() => {
    if (!uploadPreview) return;
    return () => URL.revokeObjectURL(uploadPreview);
  }, [uploadPreview]);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Choose an image file.");
      return;
    }

    setUploadError("");
    const preview = URL.createObjectURL(file);
    setUploadPreview(preview);
    try {
      await onUpload(file);
    } finally {
      setUploadPreview((current) => current === preview ? null : current);
    }
  }

  return (
    <>
      <section className="space-y-4 rounded-xl border border-line bg-surface-soft/50 p-4">
      <div>
        <h4 className="font-semibold">Profile photo</h4>
        <p className="mt-1 text-xs text-muted-foreground">
          Preview changes before saving. Removing the photo restores the public fallback icon.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative aspect-square h-36 w-36 shrink-0 self-center overflow-hidden rounded-full border border-line bg-surface text-accent-500 sm:self-auto">
          {src && failedSrc !== src ? (
            <Image
              src={src}
              alt={`${name} profile photo preview`}
              fill
              unoptimized
              sizes="144px"
              onError={() => setFailedSrc(src)}
              className="object-cover object-top"
            />
          ) : (
            <div
              role="img"
              aria-label={`${name} profile photo fallback`}
              className="flex h-full w-full items-center justify-center"
            >
              <Code2 aria-hidden="true" className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <label
              htmlFor="profile-image-url"
              className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Photo URL
            </label>
            <input
              id="profile-image-url"
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="https://... or /images/..."
              disabled={disabled}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-accent-500/40 px-3 text-sm font-semibold text-accent-700 dark:text-accent-300">
              <Upload aria-hidden="true" className="h-4 w-4" />
              Upload photo
              <input
                type="file"
                accept="image/*"
                disabled={disabled}
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  void handleUpload(file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {src && (
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  requestConfirmation(
                    {
                      title: "Remove profile photo?",
                      description:
                        "The profile will use its fallback icon instead. The stored media file will not be deleted.",
                    },
                    () => {
                      setUploadPreview(null);
                      onChange("");
                    },
                  )
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-500/30 px-3 text-sm font-semibold text-red-700 disabled:opacity-50 dark:text-red-300"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
                Remove photo
              </button>
            )}
          </div>
          {uploadError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-300">
              {uploadError}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Uploaded files are stored in portfolio-media. Save changes to publish.
          </p>
        </div>
      </div>
      </section>
      {dialog}
    </>
  );
}
