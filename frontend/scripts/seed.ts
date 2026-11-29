import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { PROFILE_DATA, EDUCATION_LIST, PRIOR_EDUCATION, PRIOR_EDUCATION_MEDIA } from "../data/portfolio";
import { PROJECTS } from "../data/projects";
import { EXPERIENCE_ITEMS } from "../data/experience";
import { CERTIFICATES } from "../data/certificates";
import { TECHNOLOGIES, TECHNOLOGY_GROUPS } from "../data/technologies";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY before seeding.");
}

const supabase = createClient(url, key);

async function upsert(table: string, rows: unknown[], idColumn = "id") {
  if (!rows.length) return;
  const { error } = await supabase.from(table).upsert(rows, { onConflict: idColumn });
  if (error) throw new Error(`${table}: ${error.message}`);
}

await upsert("profile", [{
  id: "main",
  brand_initials: PROFILE_DATA.brandInitials,
  name: PROFILE_DATA.name,
  full_name: PROFILE_DATA.fullName,
  profile_image: PROFILE_DATA.profileImage,
  role_label: PROFILE_DATA.roleLabel,
  hero_title_prefix: PROFILE_DATA.heroTitlePrefix,
  hero_headline: PROFILE_DATA.heroHeadline,
  hero_summary: PROFILE_DATA.heroSummary,
  about_bio: PROFILE_DATA.aboutBio,
  professional_focus: PROFILE_DATA.professionalFocus,
  location: PROFILE_DATA.location,
  email: PROFILE_DATA.email,
  phone: PROFILE_DATA.phone,
  cv_path: PROFILE_DATA.cvPath,
  github: PROFILE_DATA.github,
  linkedin: PROFILE_DATA.linkedin,
  telegram: PROFILE_DATA.telegram,
  telegram_handle: PROFILE_DATA.telegramHandle,
  languages: PROFILE_DATA.languages,
  contact_items: [],
}]);

await upsert("projects", PROJECTS.map((item, index) => ({
  id: item.id,
  title: item.title,
  subtitle: item.subtitle,
  description: item.description,
  tech_stack: item.techStack,
  category: item.category,
  image: item.image ?? null,
  image_alt: item.imageAlt ?? null,
  gallery: item.gallery ?? [],
  highlights: item.highlights ?? [],
  live_url: item.liveUrl ?? null,
  github_url: item.githubUrl ?? null,
  featured: true,
  sort_order: index,
})));

await upsert("experience", EXPERIENCE_ITEMS.map((item, index) => ({
  id: item.id,
  type: item.type,
  organization: item.organization,
  logo: item.logo ?? null,
  branch: item.branch,
  role: item.role,
  focus: item.focus,
  period: item.period,
  duration: item.duration,
  summary: item.summary,
  responsibilities: item.responsibilities,
  photos: item.photos ?? [],
  documents: item.documents ?? [],
  sort_order: index,
})));

await upsert("education", EDUCATION_LIST.map((item, index) => ({
  id: index === 0 ? "university-gondar" : item.institution,
  degree: item.degree,
  institution: item.institution,
  college: item.college,
  department: item.department,
  period: item.period,
  location: item.location,
  cgpa: item.cgpa,
  national_exit_exam: item.nationalExitExam,
  academic_journey: item.academicJourney,
  practical_skills: item.practicalSkills,
  completion_status: item.completionStatus,
  medium_of_instruction: item.mediumOfInstruction,
  verification_context: item.verificationContext,
  sort_order: index,
})));

await upsert("prior_education", PRIOR_EDUCATION.map((item, index) => ({
  id: item.id,
  title: item.title,
  institution: item.institution,
  location: item.location,
  media_set: PRIOR_EDUCATION_MEDIA[item.id] ?? null,
  sort_order: index,
})));

await upsert("certificates", CERTIFICATES.map((item, index) => ({
  id: item.id,
  title: item.title,
  issuer: item.issuer,
  note: item.note,
  image: item.image ?? null,
  image_alt: item.imageAlt ?? null,
  document: item.document ?? null,
  sort_order: index,
})));

await upsert("skill_categories", TECHNOLOGY_GROUPS.map((item, index) => ({
  id: item.id,
  title: item.title,
  subtitle: item.subtitle,
  sort_order: index,
})));

await upsert("skills", TECHNOLOGIES.map((item, index) => ({
  id: item.id,
  name: item.name,
  logo: item.logo,
  category: item.category,
  role: item.role,
  practical_use: item.practicalUse,
  strengths: item.strengths,
  in_tech_stack_strip: item.inTechStackStrip,
  experience_order: item.experienceOrder ?? null,
  sort_order: index,
})));

console.log("Portfolio seed completed.");
