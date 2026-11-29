"use client";

import { useId } from "react";
import { Link2, Phone } from "lucide-react";
import Linkedin from "@devicons-pack/react/original/linkedin";
import {
  siGithub,
  siGmail,
  siInstagram,
  siTelegram,
  siWhatsapp,
} from "simple-icons";

interface ContactIconProps {
  icon?: string;
  className?: string;
}

export default function ContactIcon({
  icon,
  className = "h-6 w-6",
}: ContactIconProps) {
  const gradientId = `instagram-gradient-${useId().replace(/:/g, "")}`;

  if (icon === "email") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        fill="#EA4335"
        viewBox="0 0 24 24"
      >
        <path d={siGmail.path} />
      </svg>
    );
  }

  if (icon === "phone") {
    return (
      <Phone aria-hidden="true" className={`${className} text-[#16A34A]`} />
    );
  }

  if (icon === "instagram") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
        <defs>
          <linearGradient
            id={gradientId}
            x1="2"
            y1="22"
            x2="22"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FCAF45" />
            <stop offset="0.5" stopColor="#E1306C" />
            <stop offset="1" stopColor="#833AB4" />
          </linearGradient>
        </defs>
        <path fill={`url(#${gradientId})`} d={siInstagram.path} />
      </svg>
    );
  }

  if (icon === "whatsapp") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        fill="#25D366"
        viewBox="0 0 24 24"
      >
        <path d={siWhatsapp.path} />
      </svg>
    );
  }

  if (icon === "telegram") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        fill="#229ED9"
        viewBox="0 0 24 24"
      >
        <path d={siTelegram.path} />
      </svg>
    );
  }

  if (icon === "github") {
    return (
      <svg
        aria-hidden="true"
        className={`${className} text-[#181717] dark:text-white`}
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d={siGithub.path} />
      </svg>
    );
  }

  if (icon === "linkedin") {
    return <Linkedin aria-hidden="true" className={className} />;
  }

  return <Link2 aria-hidden="true" className={className} />;
}
