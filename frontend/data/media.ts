export interface MediaItem {
  id: string;
  src?: string;
  alt: string;
  caption?: string;
  category: "ethiopia" | "project" | "education";
}

// በፈለክ ጊዜ ፎቶ ጨምር፣ ቀንስ ወይም src ቀይር — ኮድ መቀየር አያስፈልግም
export const UNIVERSITY_LOGO_MEDIA: MediaItem = {
  id: "university-gondar-logo",
  src: "/assets/uog-logo.jpg",
  alt: "University of Gondar logo",
  category: "education",
};

export const MEDIA_ITEMS: MediaItem[] = [
  UNIVERSITY_LOGO_MEDIA,
  {
    id: "ethiopia-lalibela",
    src: "/images/ethiopia.jpg",
    alt: "Lalibela, Ethiopia",
    caption: "Ethiopia",
    category: "ethiopia",
  },
  // ተጨማሪ ፎቶዎችን በፈለክ ቁጥር እዚህ ማከል ትችላለህ፦
  // {
  //   id: "ethiopia-addis",
  //   src: "/images/addis.jpg",
  //   alt: "Addis Ababa, Ethiopia",
  //   caption: "Addis Ababa",
  //   category: "ethiopia",
  // },
];

export function getMediaByCategory(category: MediaItem["category"]): MediaItem[] {
  return MEDIA_ITEMS.filter((item) => item.category === category);
}