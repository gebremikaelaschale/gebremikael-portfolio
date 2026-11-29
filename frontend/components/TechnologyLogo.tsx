import type { DevIconComponent } from "@devicons-pack/react";
import {
  siAndroid,
  siCss,
  siExpress,
  siExpo,
  siGit,
  siHtml5,
  siJavascript,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import { Network, Terminal, type LucideIcon } from "lucide-react";
import Csharp from "@devicons-pack/react/original/csharp";
import Cplusplus from "@devicons-pack/react/original/cplusplus";
import Java from "@devicons-pack/react/original/java";
import Oracle from "@devicons-pack/react/original/oracle";
import Postgresql from "@devicons-pack/react/original/postgresql";
import type { TechnologyLogoId } from "@/data/technologies";

type TechnologyLogoDefinition =
  | {
      kind: "simple";
      icon: SimpleIcon;
      tickerColor?: string;
      monochromeInSkills?: boolean;
    }
  | { kind: "devicon"; Component: DevIconComponent }
  | { kind: "lucide"; Component: LucideIcon };

const TECHNOLOGY_LOGOS: Record<TechnologyLogoId, TechnologyLogoDefinition> = {
  react: { kind: "simple", icon: siReact },
  nextjs: {
    kind: "simple",
    icon: siNextdotjs,
    tickerColor: "#ffffff",
    monochromeInSkills: true,
  },
  typescript: { kind: "simple", icon: siTypescript },
  nodejs: { kind: "simple", icon: siNodedotjs },
  python: { kind: "simple", icon: siPython },
  java: { kind: "devicon", Component: Java },
  mongodb: { kind: "simple", icon: siMongodb },
  postgresql: { kind: "devicon", Component: Postgresql },
  tailwindcss: { kind: "simple", icon: siTailwindcss },
  php: { kind: "simple", icon: siPhp },
  expressjs: {
    kind: "simple",
    icon: siExpress,
    tickerColor: "#ffffff",
    monochromeInSkills: true,
  },
  cplusplus: { kind: "devicon", Component: Cplusplus },
  csharp: { kind: "devicon", Component: Csharp },
  html5: { kind: "simple", icon: siHtml5 },
  css3: { kind: "simple", icon: siCss },
  javascript: { kind: "simple", icon: siJavascript },
  oracle: { kind: "devicon", Component: Oracle },
  git: { kind: "simple", icon: siGit },
  android: { kind: "simple", icon: siAndroid },
  expo: {
    kind: "simple",
    icon: siExpo,
    monochromeInSkills: true,
  },
  api: { kind: "lucide", Component: Network },
  adb: { kind: "lucide", Component: Terminal },
};

interface TechnologyLogoProps {
  logo: TechnologyLogoId;
  variant?: "ticker" | "skill";
  className?: string;
}

export default function TechnologyLogo({
  logo,
  variant = "skill",
  className = "h-4 w-4 shrink-0",
}: TechnologyLogoProps) {
  const definition = TECHNOLOGY_LOGOS[logo];

  if (definition.kind === "devicon" || definition.kind === "lucide") {
    const Icon = definition.Component;
    return <Icon aria-hidden="true" className={className} />;
  }

  const useMonochrome =
    variant === "skill" && definition.monochromeInSkills;
  const fill = useMonochrome
    ? "currentColor"
    : variant === "ticker" && definition.tickerColor
      ? definition.tickerColor
      : `#${definition.icon.hex}`;
  const toneClass = useMonochrome ? "text-slate-900 dark:text-white" : "";

  return (
    <svg
      aria-hidden="true"
      className={`${className} ${toneClass}`}
      fill={fill}
      viewBox="0 0 24 24"
    >
      <path d={definition.icon.path} />
    </svg>
  );
}
