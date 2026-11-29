export interface EducationItem {
  id?: string;
  degree: string;
  institution: string;
  college: string;
  department: string;
  period: string;
  location: string;
  cgpa: string;
  nationalExitExam: string;
  academicJourney: string;
  practicalSkills: string[];
  completionStatus: string;
  mediumOfInstruction: string;
  verificationContext: string;
  academicMedia?: EducationMediaItem[];
}

export interface EducationMediaItem {
  id: string;
  title: string;
  filename: string;
  src?: string;
  alt: string;
  kind: "photo" | "document";
}

export function normalizeEducationMedia(value: unknown): EducationMediaItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, index) => {
    if (typeof item === "string" && item.trim()) {
      return [
        {
          id: `education-media-${index}`,
          title: item.split("/").filter(Boolean).pop() || `Photo ${index + 1}`,
          filename: item.split("/").filter(Boolean).pop() || `photo-${index + 1}`,
          src: item,
          alt: "",
          kind: "photo" as const,
        },
      ];
    }

    if (!item || typeof item !== "object") return [];
    const media = item as Record<string, unknown>;
    const src = typeof media.src === "string" ? media.src : undefined;
    const title =
      typeof media.title === "string" ? media.title : `Education media ${index + 1}`;
    const filename =
      typeof media.filename === "string" ? media.filename : title;

    return [
      {
        id:
          typeof media.id === "string" && media.id
            ? media.id
            : `education-media-${index}`,
        title,
        filename,
        ...(src ? { src } : {}),
        alt: typeof media.alt === "string" ? media.alt : title,
        kind: media.kind === "document" ? "document" as const : "photo" as const,
      },
    ];
  });
}

export interface PriorEducationMediaSet {
  buttonLabel: string;
  dialogTitle: string;
  photos: EducationMediaItem[];
}

export interface EducationPillarItem {
  id: string;
  title: string;
  coursework: string;
  topics: string[];
  projectHighlight?: string;
}

export interface PriorEducationItem {
  id: string;
  title: string;
  institution: string;
  location: string;
}

export const PROFILE_DATA = {
  brandInitials: "GA",
  name: "Gebremikael Aschale",
  fullName: "Gebremikael Aschale",
  profileImage: "/assets/gebre-cutout.webp",
  roleLabel: "Mobile App Developer | Full-Stack Software Engineer",
  heroTitlePrefix: "Hi - I'm",
  heroHeadline: "Mobile App Developer | Full-Stack Software Engineer",
  heroSummary:
    "I'm a Computer Science graduate from the University of Gondar, passionate about building scalable mobile applications and modern web solutions. I turn ideas into reliable, user-focused digital products through clean code, thoughtful design, and modern technologies.",
  aboutBio:
    "I’m a Computer Science graduate of the University of Gondar and a Mobile App & Full-Stack Developer. I focus on practical, reliable software—understanding real needs, creating clear user experiences, and choosing tools that fit the problem.",
  professionalFocus: "Mobile App Development & Full-Stack Engineering",
  location: "Addis Ababa, Ethiopia",
  email: "gebereaschale@gmail.com",
  phone: "+251 929 111744",
  cvPath: "/assets/Gebremikael_Aschale_CV.pdf",
  github: "https://github.com/gebremikaelaschale",
  linkedin: "https://linkedin.com/in/geberemikael-aschale",
  telegram: "https://t.me/Ey2014",
  telegramHandle: "@Ey2014",
  languages: ["Amharic", "Awi (Agewigna)", "English"],
};

export interface ContactItem {
  id: string;
  label: string;
  href?: string;
  value?: string;
  icon?: string;
}

export const CONTACT_ITEMS: ContactItem[] = [
  {
    id: "email",
    label: "Email",
    href: PROFILE_DATA.email
      ? `mailto:${PROFILE_DATA.email}`
      : undefined,
    value: PROFILE_DATA.email,
    icon: "email",
  },
  {
    id: "phone",
    label: "Phone",
    href: "tel:+251929111744",
    value: "+251929111744",
    icon: "phone",
  },
  {
    id: "telegram",
    label: "Telegram",
    href: PROFILE_DATA.telegram,
    icon: "telegram",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://instagram.com/gebre.24",
    icon: "instagram",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: "https://wa.me/251929111744",
    icon: "whatsapp",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: PROFILE_DATA.linkedin,
    icon: "linkedin",
  },
  {
    id: "github",
    label: "GitHub",
    href: PROFILE_DATA.github,
    icon: "github",
  },
];

export const PROFILE_SOCIAL_LINKS: Array<ContactItem & { href: string }> =
  CONTACT_ITEMS.filter(
    (item): item is ContactItem & { href: string } =>
      ["email", "instagram", "whatsapp", "linkedin", "github"].includes(
        item.id
      ) &&
      typeof item.href === "string" &&
      item.href.trim().length > 0
  );

export const ABOUT_HIGHLIGHTS = [
  {
    title: "Engineering Mindset & Reliability",
    description:
      "I break requirements into manageable parts, build structured solutions, and pay attention to validation, edge cases, and dependable behavior.",
  },
  {
    title: "UI/UX & Responsive Craft",
    description:
      "I aim for clear, accessible interfaces that adapt across screen sizes and make software straightforward to use.",
  },
  {
    title: "Adaptability & Growth",
    description:
      "I build on my Computer Science foundation, keep learning, and choose technologies according to the needs of the task rather than a fixed stack.",
  },
];

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#stack" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact-me" },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    degree: "Bachelor of Science in Computer Science",
    institution: "University of Gondar",
    college: "College of Informatics",
    department: "Computer Science",
    period: "09/2022 – 06/2026",
    location: "Gondar, Ethiopia",
    cgpa: "3.42 / 4.00",
    nationalExitExam: "63%",
    academicJourney: "Four-year undergraduate Computer Science program",
    practicalSkills: [
      "Full-stack application development",
      "Mobile app development",
      "Database-backed software",
      "Software development practices",
    ],
    completionStatus: "Degree completed",
    mediumOfInstruction: "English",
    verificationContext:
      "These details reflect the academic information provided for this portfolio. Official verification should be requested from the University of Gondar.",
  },
];

export const UNIVERSITY_ACADEMIC_MEDIA: EducationMediaItem[] = [];

export const EDUCATION_PILLARS: EducationPillarItem[] = [
  {
    id: "algorithms-foundations",
    title: "Algorithms & Core Foundations",
    coursework: "Data Structures & Algorithms",
    topics: [
      "Computational thinking and problem-solving",
      "Writing efficient, structured code",
    ],
  },
  {
    id: "software-engineering",
    title: "Software Engineering & System Design",
    coursework: "Software Engineering",
    topics: [
      "Requirement analysis and modular architecture",
      "Building practical end-to-end systems",
    ],
    projectHighlight:
      "Final-year full-stack work: Smart Internship Placement System",
  },
  {
    id: "databases-data-management",
    title: "Databases & Data Management",
    coursework: "Advanced Database Systems",
    topics: [
      "Relational and non-relational database modeling",
      "Query design and data integrity",
    ],
  },
  {
    id: "security-reliability",
    title: "Security & Reliability",
    coursework: "Computer Security",
    topics: [
      "Safe system practices and authentication/access awareness",
      "Resilient application design",
    ],
  },
];

export const EDUCATION_GROWTH_SUMMARY =
  "Four years of university coursework, project work, and independent problem-solving prepared Gebremikael for real-world mobile and full-stack software development.";

export const PRIOR_EDUCATION: PriorEducationItem[] = [
  {
    id: "primary-education",
    title: "Primary Education (Grades 1–8)",
    institution: "ቅዱስ መድኃኔዓለም አካዳሚ",
    location: "Awi",
  },
  {
    id: "secondary-transcript",
    title: "Secondary / Preparatory Education (Grades 11–12)",
    institution: "Chagni Pre & Secondary School",
    location: "Awi Zone, Amhara Region",
  },
];

export const PRIOR_EDUCATION_MEDIA: Record<string, PriorEducationMediaSet> = {
  "primary-education": {
    buttonLabel: "View Certificate Photo",
    dialogTitle: "Primary Leaving Certificate",
    photos: [
      {
        id: "primary-leaving-certificate",
        title: "Primary Leaving Certificate",
        filename: "image_2206e1.jpg",
        alt: "Primary school leaving certificate",
        kind: "document",
      },
    ],
  },
  "secondary-transcript": {
    buttonLabel: "View Transcript Photo",
    dialogTitle: "Secondary School Transcripts",
    photos: [
      {
        id: "secondary-transcript-page-1",
        title: "Transcript photo 1",
        filename: "image_2206fe.jpg",
        alt: "Secondary school transcript photo, first image",
        kind: "document",
      },
      {
        id: "secondary-transcript-page-2",
        title: "Transcript photo 2",
        filename: "image_22071b.jpg",
        alt: "Secondary school transcript photo, second image",
        kind: "document",
      },
    ],
  },
};
