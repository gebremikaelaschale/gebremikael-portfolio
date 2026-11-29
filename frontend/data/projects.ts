export interface ProjectGalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

export function normalizeProjectGallery(value: unknown): ProjectGalleryImage[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, index) => {
    if (typeof item === "string" && item.trim()) {
      return [
        {
          id: `project-image-${index}`,
          src: item,
          alt: "",
        },
      ];
    }

    if (!item || typeof item !== "object") return [];
    const image = item as Record<string, unknown>;
    if (typeof image.src !== "string" || !image.src.trim()) return [];

    return [
      {
        id:
          typeof image.id === "string" && image.id
            ? image.id
            : `project-image-${index}`,
        src: image.src,
        alt: typeof image.alt === "string" ? image.alt : "",
        ...(typeof image.caption === "string"
          ? { caption: image.caption }
          : {}),
      },
    ];
  });
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  category: "Full-Stack" | "Mobile & Systems" | "Machine Learning";
  image?: string;
  imageAlt?: string;
  gallery?: ProjectGalleryImage[];
  highlights?: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "smart-internship-placement",
    title: "Smart Internship Placement System",
    subtitle: "Internship Placement Platform",
    description:
      "A university-focused platform designed to support internship placement and coordination between students, university administrators, and industry partners.",
    techStack: ["MongoDB", "Express.js", "React", "Node.js"],
    category: "Full-Stack",
  },
  {
    id: "email-automation-system",
    title: "Email Automation System",
    subtitle: "Email Communication Automation",
    description:
      "A web application designed to import contact information from Excel files and automate email communication.",
    techStack: ["React", "Node.js", "Express.js", "Nodemailer"],
    category: "Full-Stack",
  },
  {
    id: "fake-news-detection",
    title: "Fake News Detection System",
    subtitle: "Machine Learning & NLP",
    description:
      "A machine learning project focused on identifying potentially misleading or fake news content.",
    techStack: ["Python", "Scikit-learn", "Pandas", "NLP"],
    category: "Machine Learning",
  },
  {
    id: "dual-monitor-system",
    title: "DualMonitorSystem",
    subtitle: "Mobile & Remote Automation",
    description:
      "An Android remote monitoring and app-control application built with React Native, Expo, and TypeScript.",
    techStack: ["React Native", "TypeScript", "Expo", "Telegram Bot"],
    category: "Mobile & Systems",
  },
];
