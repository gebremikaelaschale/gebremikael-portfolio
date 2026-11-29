export interface ExperiencePhoto {
  id: string;
  title: string;
  filename: string;
  src: string;
  alt: string;
}

export interface ExperienceDocument {
  id: string;
  title: string;
  filename: string;
  href: string;
  previewSrc?: string;
}

export interface ExperienceItem {
  id: string;
  type: string;
  organization: string;
  logo?: string;
  branch: string;
  role: string;
  focus: string;
  period: string;
  duration: string;
  summary: string;
  responsibilities: string[];
  photos?: ExperiencePhoto[];
  documents?: ExperienceDocument[];
}

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: "cbe-chagni-internship",
    type: "Internship experience",
    organization: "Commercial Bank of Ethiopia (CBE)",
    logo: "/assets/cbe-internship.jpg",
    branch: "Chagni Branch",
    role: "IT Support & Operations",
    focus: "Database Management & IT Support",
    period: "July 2025 – September 2025",
    duration: "2 Months / 8 Weeks",
    summary:
      "Supported branch IT operations and gained practical exposure to database monitoring, core banking support, network setup, hardware, and end-of-day workflows.",
    responsibilities: [
      "Observed Oracle database session monitoring and lock identification.",
      "Assisted with T24 Core Banking troubleshooting.",
      "Crimped network cables and tested LAN connections.",
      "Supported branch hardware, including printers, scanners, and UPS units.",
      "Supported end-of-day (EOD) workflows.",
    ],
  },
];
