import type { MediaTitle } from "@/types/ott";

export const MOCK_CATALOG: MediaTitle[] = [
  {
    id: "mng-maravan-irumporai",
    slug: "maravan-irumporai",
    type: "manga",
    title: "Maravan Irumporai",
    tagline: "The King's Assistant",
    description:
      "In the Pandiyan realm, loyalty is etched in shadow and steel. He walks where the king cannot. He strikes where no name is spoken.",
    genres: ["Action", "Dark Fantasy", "Historical"],
    year: 2026,
    rating: "U/A 16+",
    languages: ["Tamil", "English"],
    durationOrCount: "Chapter 1",
    posterGradient: "linear-gradient(150deg, #b91c1c 0%, #450a0a 52%, #090405 100%)",
    posterImage: "/posters/maravan-irumporai.png",
    accentHex: "#ff5a1f",
    topRank: 1,
    isNew: true,
    isTrending: true,
    isFeatured: true,
  },
];
