import { existsSync } from "node:fs";
import { join } from "node:path";
import PublicEntryLoader from "@/components/PublicEntryLoader";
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
import { getPortfolioData } from "@/lib/portfolio-data";

export const instant = false;

export default async function HomePage() {
  const portfolio = await getPortfolioData();
  const profile = portfolio.profile as typeof PROFILE_DATA;
  const profileImage =
    typeof profile.profileImage === "string" ? profile.profileImage.trim() : "";
  const profileImagePath = profileImage.replace(/^\/+/, "");
  const profileImageSrc =
    profileImage &&
    (existsSync(join(process.cwd(), "public", profileImagePath)) ||
      /^https?:\/\//i.test(profileImage))
      ? profileImage
      : undefined;

  return (
    <div className="min-h-screen bg-page text-foreground">
      <PublicEntryLoader />
      <Navbar profile={profile} />
      <main>
        <Hero profile={profile} technologies={portfolio.technologies as never} profileImageSrc={profileImageSrc} />
        <About profile={profile} />
        <Skills categories={portfolio.skillCategories as never} />
        <ExperienceSection experiences={portfolio.experience as never} />
        <EducationSection
          education={portfolio.education as never}
          priorEducation={portfolio.priorEducation as never}
          priorEducationMedia={portfolio.priorEducationMedia as never}
          certificates={portfolio.certificates as never}
        />
        <Projects projects={portfolio.projects as never} />
        <ContactSection />
      </main>
      <Footer profile={profile} />
    </div>
  );
}