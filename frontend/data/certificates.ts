import type { ProjectGalleryImage } from "@/data/projects";

export interface CertificateDocument {
  href: string;
  label: string;
  filename?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  note: string;
  image?: string;
  imageAlt?: string;
  gallery?: ProjectGalleryImage[];
  document?: CertificateDocument;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "data-fundamentals",
    title: "Data Fundamentals (Global Chapters Ethiopia)",
    issuer: "Udacity — 5 Million Ethiopian Coders Initiative",
    note: "Foundational data analysis, cleaning, and processing skills.",
  },
  {
    id: "programming-fundamentals",
    title: "Programming Fundamentals",
    issuer: "Udacity",
    note: "Core programming logic, computational thinking, and problem-solving.",
  },
  {
    id: "employability-entrepreneurship",
    title: "Employability Skills & Entrepreneurship Training",
    issuer:
      "Center of Employability & Entrepreneurship Development (CEED), University of Gondar",
    note: "Purpose-driven career development, professional ethics, and entrepreneurship.",
  },
];
