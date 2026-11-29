"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { PROJECTS, type ProjectItem } from "@/data/projects";
import SectionHeading from "@/components/SectionHeading";
import ProjectCard from "@/components/ProjectCard";

interface ProjectsProps {
  projects?: typeof PROJECTS;
}

type FilterCategory = "All" | ProjectItem["category"];

const CATEGORIES: FilterCategory[] = [
  "All",
  "Full-Stack",
  "Mobile & Systems",
  "Machine Learning",
];

export default function Projects({ projects = PROJECTS }: ProjectsProps) {
  const reduceMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("All");

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  return (
    <section
      id="projects"
      className="portfolio-section portfolio-section--muted"
    >
      <div className="portfolio-container">
        <motion.div
          initial={
            reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="Selected work"
            title="Featured Projects"
            description="A selection of software projects across full-stack development, automation, mobile, and machine learning."
            action={
              <div
                role="group"
                aria-label="Filter projects"
                className="flex flex-wrap gap-2"
              >
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={isActive}
                      className={`min-h-11 rounded-lg px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] ${
                        isActive
                          ? "bg-accent-500 font-semibold text-[#03121c]"
                          : "border border-line bg-surface text-slate-700 hover:border-accent-500/50 hover:text-accent-300 dark:text-slate-300"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            }
          />
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}