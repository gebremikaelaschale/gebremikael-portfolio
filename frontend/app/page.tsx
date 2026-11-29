import { existsSync } from "node:fs";
import { join } from "node:path";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import ExperienceSection from "@/components/ExperienceSection";
import EducationSection from "@/components/EducationSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { PROFILE_DATA } from "@/data/portfolio";

export default function HomePage() {
  const profileImagePath = PROFILE_DATA.profileImage.replace(/^\/+/, "");
  const profileImageSrc = existsSync(
    join(process.cwd(), "public", profileImagePath),
  )
    ? PROFILE_DATA.profileImage
    : undefined;

  return (
    <div className="min-h-screen bg-page text-foreground">
      <Navbar />
      <main>
        <Hero profileImageSrc={profileImageSrc} />
        <About />
        <Skills />
        <ExperienceSection />
        <EducationSection />
        <Projects />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}