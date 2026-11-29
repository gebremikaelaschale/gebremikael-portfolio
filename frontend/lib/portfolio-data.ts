import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  PROFILE_DATA,
  EDUCATION_LIST,
  PRIOR_EDUCATION,
  PRIOR_EDUCATION_MEDIA,
  normalizeEducationMedia,
} from "@/data/portfolio";
import { normalizeProjectGallery, PROJECTS } from "@/data/projects";
import { EXPERIENCE_ITEMS } from "@/data/experience";
import { CERTIFICATES } from "@/data/certificates";
import { SKILL_CATEGORIES, TECHNOLOGIES } from "@/data/technologies";

async function safeRows(table: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) return null;
  return data;
}

export async function getPortfolioData() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      profile: PROFILE_DATA,
      projects: PROJECTS,
      experience: EXPERIENCE_ITEMS,
      education: EDUCATION_LIST,
      priorEducation: PRIOR_EDUCATION,
      priorEducationMedia: PRIOR_EDUCATION_MEDIA,
      certificates: CERTIFICATES,
      skillCategories: SKILL_CATEGORIES,
      technologies: TECHNOLOGIES,
    };
  }

  const [profileResult, projects, experience, education, priorEducation, certificates, skills, categories] =
    await Promise.all([
      supabase.from("profile").select("*").eq("id", "main").maybeSingle(),
      safeRows("projects"),
      safeRows("experience"),
      safeRows("education"),
      safeRows("prior_education"),
      safeRows("certificates"),
      safeRows("skills"),
      safeRows("skill_categories"),
    ]);

  const profileRow = profileResult.error ? null : profileResult.data;
  const profile = profileRow
    ? {
        ...PROFILE_DATA,
        brandInitials: profileRow.brand_initials,
        name: profileRow.name,
        fullName: profileRow.full_name ?? profileRow.name,
        profileImage: profileRow.profile_image ?? PROFILE_DATA.profileImage,
        roleLabel: profileRow.role_label,
        heroTitlePrefix: profileRow.hero_title_prefix,
        heroHeadline: profileRow.hero_headline,
        heroSummary: profileRow.hero_summary,
        aboutBio: profileRow.about_bio,
        professionalFocus: profileRow.professional_focus,
        location: profileRow.location,
        email: profileRow.email,
        phone: profileRow.phone,
        cvPath: profileRow.cv_path,
        github: profileRow.github,
        linkedin: profileRow.linkedin,
        telegram: profileRow.telegram,
        telegramHandle: profileRow.telegram_handle,
        languages: profileRow.languages ?? PROFILE_DATA.languages,
      }
    : PROFILE_DATA;

  const mappedProjects = projects?.map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    techStack: row.tech_stack ?? [],
    category: row.category,
    image: row.image ?? undefined,
    imageAlt: row.image_alt ?? undefined,
    gallery: normalizeProjectGallery(row.gallery ?? row.images),
    highlights: row.highlights ?? [],
    liveUrl: row.live_url ?? undefined,
    githubUrl: row.github_url ?? undefined,
  }));

  const mappedExperience = experience?.map((row) => ({
    id: row.id,
    type: row.type,
    organization: row.organization,
    logo: row.logo ?? undefined,
    branch: row.branch,
    role: row.role,
    focus: row.focus,
    period: row.period,
    duration: row.duration,
    summary: row.summary,
    responsibilities: row.responsibilities ?? [],
    photos: row.photos ?? [],
    documents: row.documents ?? [],
  }));

  const mappedEducation = education?.map((row) => ({
    id: row.id,
    degree: row.degree,
    institution: row.institution,
    college: row.college,
    department: row.department,
    period: row.period,
    location: row.location,
    cgpa: row.cgpa,
    nationalExitExam: row.national_exit_exam,
    academicJourney: row.academic_journey,
    practicalSkills: row.practical_skills ?? [],
    completionStatus: row.completion_status,
    mediumOfInstruction: row.medium_of_instruction,
    verificationContext: row.verification_context,
    academicMedia: normalizeEducationMedia(row.academic_media),
  }));

  const mappedCertificates = certificates?.map((row) => ({
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    note: row.note,
    image: row.image ?? undefined,
    imageAlt: row.image_alt ?? undefined,
    gallery: normalizeProjectGallery(row.gallery ?? row.images),
    document: row.document ?? undefined,
  }));

  const mappedSkills = skills?.map((row) => ({
    id: row.id,
    name: row.name,
    logo: row.logo,
    category: row.category,
    role: row.role,
    practicalUse: row.practical_use,
    strengths: row.strengths ?? [],
    inTechStackStrip: row.in_tech_stack_strip,
    experienceOrder: row.experience_order ?? undefined,
  }));

  const mappedCategories = categories?.map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
  })) ?? SKILL_CATEGORIES.map(({ id, title, subtitle }) => ({ id, title, subtitle }));

  const dynamicSkillCategories = mappedCategories.map((group) => ({
    ...group,
    skills: (mappedSkills ?? TECHNOLOGIES).filter((skill) => skill.category === group.id),
  }));

  const priorRows = priorEducation;
  const mappedPriorEducation = priorRows?.map((row) => ({
    id: row.id,
    title: row.title,
    institution: row.institution,
    location: row.location,
  }));
  const mappedPriorMedia = priorRows?.reduce<Record<string, unknown>>((result, row) => {
    if (row.media_set && typeof row.media_set === "object") {
      result[row.id] = {
        ...row.media_set,
        photos: normalizeEducationMedia(row.media_set.photos),
      };
    }
    return result;
  }, {});

  return {
    profile,
    projects: projects === null ? PROJECTS : mappedProjects ?? [],
    experience: experience === null ? EXPERIENCE_ITEMS : mappedExperience ?? [],
    education: education === null ? EDUCATION_LIST : mappedEducation ?? [],
    priorEducation:
      priorEducation === null ? PRIOR_EDUCATION : mappedPriorEducation ?? [],
    priorEducationMedia:
      priorEducation === null ? PRIOR_EDUCATION_MEDIA : mappedPriorMedia ?? {},
    certificates:
      certificates === null ? CERTIFICATES : mappedCertificates ?? [],
    skillCategories:
      skills === null ? SKILL_CATEGORIES : dynamicSkillCategories,
    technologies: skills === null ? TECHNOLOGIES : mappedSkills ?? [],
  };
}
