export type ContentType = "anime" | "manga" | "podcast" | "news";

export type SectionMood = "all" | "anime" | "manga" | "podcast" | "news";

export type UiLang = "en" | "ta" | "hi" | "te";

export interface MediaTitle {
  id: string;
  slug: string;
  type: ContentType;
  title: string;
  tagline: string;
  description: string;
  genres: string[];
  year: number;
  rating: string;
  languages: string[];
  durationOrCount: string;
  posterGradient: string;
  posterImage?: string;
  accentHex: string;
  progressPercent?: number;
  topRank?: number;
  isNew?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
}
