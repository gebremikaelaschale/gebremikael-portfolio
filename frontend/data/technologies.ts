export const TECHNOLOGY_GROUPS = [
  {
    id: "languages",
    title: "Languages",
    subtitle: "Programming foundations for web and application work",
  },
  {
    id: "frontend-web",
    title: "Frontend & Web",
    subtitle: "Web interfaces and application UI frameworks",
  },
  {
    id: "backend-apis",
    title: "Backend & APIs",
    subtitle: "Application logic and service endpoints",
  },
  {
    id: "databases",
    title: "Databases",
    subtitle: "Working with document and relational data stores",
  },
  {
    id: "mobile",
    title: "Mobile Development",
    subtitle: "Cross-platform and Android application development",
  },
  {
    id: "tools-workflow",
    title: "Tools & Workflow",
    subtitle: "Version control and Android development tooling",
  },
] as const;

export type TechnologyCategory =
  (typeof TECHNOLOGY_GROUPS)[number]["id"];

export type TechnologyLogoId =
  | "react"
  | "nextjs"
  | "typescript"
  | "nodejs"
  | "python"
  | "java"
  | "mongodb"
  | "postgresql"
  | "tailwindcss"
  | "php"
  | "expressjs"
  | "cplusplus"
  | "csharp"
  | "html5"
  | "css3"
  | "javascript"
  | "oracle"
  | "git"
  | "android"
  | "expo"
  | "api"
  | "adb";

export interface TechnologyProfile {
  id: string;
  name: string;
  logo: TechnologyLogoId;
  category: TechnologyCategory;
  role: string;
  practicalUse: string;
  strengths: string[];
  inTechStackStrip: boolean;
  experienceOrder?: number;
}

export const TECHNOLOGIES: TechnologyProfile[] = [
  {
    id: "react",
    name: "React",
    logo: "react",
    category: "frontend-web",
    role: "A JavaScript library for building component-based user interfaces.",
    practicalUse:
      "Compose screens from reusable components and update the interface as application state or data changes.",
    strengths: [
      "Reusable component model",
      "Declarative, state-driven rendering",
      "Broad ecosystem for web applications",
    ],
    inTechStackStrip: true,
    experienceOrder: 2,
  },
  {
    id: "nextjs",
    name: "Next.js",
    logo: "nextjs",
    category: "frontend-web",
    role: "A React framework for production web applications.",
    practicalUse:
      "Build routed web experiences and combine client-side interfaces with server rendering and data-handling features where appropriate.",
    strengths: [
      "Integrated routing and rendering options",
      "Performance and asset optimizations",
      "Full-stack capabilities within a React project",
    ],
    inTechStackStrip: true,
    experienceOrder: 4,
  },
  {
    id: "typescript",
    name: "TypeScript",
    logo: "typescript",
    category: "languages",
    role: "A typed language that adds static type checking to JavaScript.",
    practicalUse:
      "Describe data shapes and function contracts so editors and build checks can catch many mistakes before code runs.",
    strengths: [
      "Compile-time type checking",
      "Improved refactoring confidence",
      "Rich editor and tooling support",
    ],
    inTechStackStrip: true,
    experienceOrder: 1,
  },
  {
    id: "nodejs",
    name: "Node.js",
    logo: "nodejs",
    category: "backend-apis",
    role: "A JavaScript runtime for server-side and command-line applications.",
    practicalUse:
      "Run server logic, API services, and development scripts using JavaScript outside the browser.",
    strengths: [
      "Asynchronous I/O model",
      "Shared JavaScript ecosystem",
      "Large package ecosystem",
    ],
    inTechStackStrip: true,
    experienceOrder: 5,
  },
  {
    id: "python",
    name: "Python",
    logo: "python",
    category: "languages",
    role: "A general-purpose language used for application, scripting, and data work.",
    practicalUse:
      "Write readable application logic, automate repeatable tasks, and process data with focused libraries.",
    strengths: [
      "Readable syntax",
      "Broad standard and third-party libraries",
      "Useful across scripting and data workflows",
    ],
    inTechStackStrip: true,
  },
  {
    id: "java",
    name: "Java",
    logo: "java",
    category: "languages",
    role: "A statically typed, object-oriented programming language.",
    practicalUse:
      "Structure application code into classes and packages for desktop, backend, and other JVM-based systems.",
    strengths: [
      "Strong type system",
      "Mature JVM ecosystem",
      "Portable runtime model",
    ],
    inTechStackStrip: true,
  },
  {
    id: "javafx",
    name: "JavaFX",
    logo: "java",
    category: "frontend-web",
    role: "A Java framework for building desktop user interfaces.",
    practicalUse:
      "Create desktop screens from UI controls, layouts, styles, and event handlers.",
    strengths: [
      "Rich desktop UI controls",
      "Scene-graph based layouts",
      "Java integration and CSS styling",
    ],
    inTechStackStrip: true,
  },
  {
    id: "mongodb",
    name: "MongoDB",
    logo: "mongodb",
    category: "databases",
    role: "A document database that stores data in flexible BSON documents.",
    practicalUse:
      "Model related application data as documents and query collections through filters, projections, and indexes.",
    strengths: [
      "Flexible document model",
      "Rich query and aggregation capabilities",
      "Indexes for common access patterns",
    ],
    inTechStackStrip: true,
    experienceOrder: 7,
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    logo: "postgresql",
    category: "databases",
    role: "An open-source relational database with strong SQL support.",
    practicalUse:
      "Represent structured data in related tables and query it with joins, constraints, and transactions.",
    strengths: [
      "Transactional reliability",
      "Rich SQL and data types",
      "Strong constraints and indexing",
    ],
    inTechStackStrip: true,
  },
  {
    id: "tailwind-css",
    name: "Tailwind CSS",
    logo: "tailwindcss",
    category: "frontend-web",
    role: "A utility-first CSS framework for composing interface styles.",
    practicalUse:
      "Apply layout, typography, color, and responsive states directly through small composable utilities.",
    strengths: [
      "Responsive variants",
      "Consistent design tokens",
      "Fast iteration without naming one-off classes",
    ],
    inTechStackStrip: true,
    experienceOrder: 8,
  },
  {
    id: "php",
    name: "PHP",
    logo: "php",
    category: "languages",
    role: "A server-side language commonly used for web applications.",
    practicalUse:
      "Handle request logic, render pages, and connect web endpoints to application and data layers.",
    strengths: [
      "Web-focused runtime",
      "Broad hosting availability",
      "Mature framework and package ecosystem",
    ],
    inTechStackStrip: true,
  },
  {
    id: "expressjs",
    name: "Express.js",
    logo: "expressjs",
    category: "backend-apis",
    role: "A lightweight web framework for Node.js.",
    practicalUse:
      "Define HTTP routes and middleware for APIs, request validation, and server-side behavior.",
    strengths: [
      "Composable middleware",
      "Simple routing model",
      "Direct integration with Node.js packages",
    ],
    inTechStackStrip: true,
    experienceOrder: 6,
  },
  {
    id: "cpp",
    name: "C++",
    logo: "cplusplus",
    category: "languages",
    role: "A compiled, general-purpose language used where performance and control matter.",
    practicalUse:
      "Build software with explicit control over data structures, resource use, and low-level operations.",
    strengths: [
      "High-performance compiled code",
      "Fine-grained resource control",
      "Support for multiple programming paradigms",
    ],
    inTechStackStrip: true,
  },
  {
    id: "csharp",
    name: "C#",
    logo: "csharp",
    category: "languages",
    role: "A statically typed language in the .NET ecosystem.",
    practicalUse:
      "Develop application logic and services using .NET libraries, asynchronous APIs, and structured types.",
    strengths: [
      "Strong type system",
      "Modern async programming support",
      "Integrated .NET tooling and libraries",
    ],
    inTechStackStrip: true,
  },
  {
    id: "react-native",
    name: "React Native",
    logo: "react",
    category: "mobile",
    role: "A framework for building native mobile interfaces with React.",
    practicalUse:
      "Share application logic and UI patterns across iOS and Android while rendering native platform components.",
    strengths: [
      "Cross-platform development",
      "Reusable React component patterns",
      "Native platform integrations",
    ],
    inTechStackStrip: true,
    experienceOrder: 3,
  },
  {
    id: "html5",
    name: "HTML5",
    logo: "html5",
    category: "frontend-web",
    role: "The markup foundation for structuring web content.",
    practicalUse:
      "Use semantic elements and form controls to define accessible page structure and browser-native behavior.",
    strengths: [
      "Semantic document structure",
      "Native forms and media elements",
      "Broad browser support",
    ],
    inTechStackStrip: true,
  },
  {
    id: "css3",
    name: "CSS3",
    logo: "css3",
    category: "frontend-web",
    role: "The styling language that controls web presentation and layout.",
    practicalUse:
      "Create responsive layouts, visual hierarchy, transitions, and component states across screen sizes.",
    strengths: [
      "Flexible layout systems",
      "Responsive media and container rules",
      "Visual states and motion effects",
    ],
    inTechStackStrip: true,
  },
  {
    id: "javascript",
    name: "JavaScript",
    logo: "javascript",
    category: "languages",
    role: "A programming language for interactive browser and server applications.",
    practicalUse:
      "Respond to user events, transform data, and implement behavior across browser interfaces and server runtimes.",
    strengths: [
      "Runs across browser and server environments",
      "Event-driven interaction model",
      "Extensive ecosystem",
    ],
    inTechStackStrip: true,
  },
  {
    id: "oracle-database",
    name: "Oracle Database",
    logo: "oracle",
    category: "databases",
    role: "A relational database management system for structured data.",
    practicalUse:
      "Store and query structured records with SQL, transactions, constraints, and database-side tools.",
    strengths: [
      "Mature relational features",
      "Transaction and concurrency controls",
      "Broad enterprise tooling",
    ],
    inTechStackStrip: true,
  },
  {
    id: "git",
    name: "Git",
    logo: "git",
    category: "tools-workflow",
    role: "A distributed version control system.",
    practicalUse:
      "Record changes as commits, work on isolated branches, and review or integrate code collaboratively.",
    strengths: [
      "Local history and branching",
      "Flexible collaboration workflows",
      "Change tracking and rollback",
    ],
    inTechStackStrip: true,
  },
  {
    id: "rest-apis",
    name: "REST APIs",
    logo: "api",
    category: "backend-apis",
    role: "An HTTP API style that organizes operations around resources.",
    practicalUse:
      "Design endpoints with clear resource paths, HTTP methods, status codes, and stateless requests.",
    strengths: [
      "Predictable resource-oriented interfaces",
      "HTTP interoperability",
      "Clear separation between clients and services",
    ],
    inTechStackStrip: false,
  },
  {
    id: "android",
    name: "Android",
    logo: "android",
    category: "mobile",
    role: "A mobile platform and application ecosystem.",
    practicalUse:
      "Build mobile experiences that account for activity lifecycle, permissions, device capabilities, and platform UI.",
    strengths: [
      "Broad device reach",
      "Rich platform APIs",
      "Mature development and testing tools",
    ],
    inTechStackStrip: false,
  },
  {
    id: "expo",
    name: "Expo",
    logo: "expo",
    category: "mobile",
    role: "A framework and toolchain for React Native applications.",
    practicalUse:
      "Develop, preview, and build React Native apps with managed tooling and a collection of native APIs.",
    strengths: [
      "Streamlined development setup",
      "Integrated build and preview workflows",
      "Access to common device capabilities",
    ],
    inTechStackStrip: false,
  },
  {
    id: "adb",
    name: "ADB",
    logo: "adb",
    category: "tools-workflow",
    role: "The Android Debug Bridge command-line utility.",
    practicalUse:
      "Connect to devices or emulators to install builds, inspect logs, and run development commands.",
    strengths: [
      "Direct device and emulator access",
      "Useful install and debugging commands",
      "Scriptable development workflows",
    ],
    inTechStackStrip: false,
  },
];

export const SKILL_CATEGORIES = TECHNOLOGY_GROUPS.map((group) => ({
  ...group,
  skills: TECHNOLOGIES.filter(
    (technology) => technology.category === group.id
  ),
}));

export const HERO_TECHNOLOGIES = TECHNOLOGIES.filter(
  (technology) => technology.inTechStackStrip
);

const EXPERIENCE_TECHNOLOGIES = TECHNOLOGIES.filter(
  (
    technology
  ): technology is TechnologyProfile & { experienceOrder: number } =>
    typeof technology.experienceOrder === "number"
);

export const TECH_STACK = EXPERIENCE_TECHNOLOGIES.sort(
  (left, right) => left.experienceOrder - right.experienceOrder
).map((technology) => technology.name);
