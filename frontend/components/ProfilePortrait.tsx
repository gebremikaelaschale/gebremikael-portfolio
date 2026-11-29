"use client";

import Image from "next/image";
import { useState } from "react";
import { Code2 } from "lucide-react";

interface ProfilePortraitProps {
  src?: string;
  alt: string;
}

export default function ProfilePortrait({
  src,
  alt,
}: ProfilePortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-transparent text-[#00d8c8]"
      >
        <Code2
          aria-hidden="true"
          className="h-16 w-16 drop-shadow-[0_0_18px_rgba(0,216,200,0.3)] sm:h-20 sm:w-20"
        />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 36vw, 72vw"
      loading="eager"
      fetchPriority="high"
      onError={() => setFailedSrc(src)}
      className="h-full w-full object-cover object-top"
    />
  );
}
