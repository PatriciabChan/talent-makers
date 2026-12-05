import type { PackageCategory } from "@/types/models";

export const ORDERED_CATEGORIES: PackageCategory[] = [
  "wedding",
  "singing",
  "photography",
  "videography",
  "editing",
];

export const CATEGORY_META: Record<
  PackageCategory,
  {
    label: string;
    subtitle: string;
    badgeClass: string;
  }
> = {
  wedding: {
    label: "Wedding Bundles",
    subtitle:
      "Multi-disciplinary collective bundles uniting live music, photography, and wedding cinema.",
    badgeClass: "bg-rose-100/80 text-rose-900 ring-rose-200",
  },
  singing: {
    label: "Live Singing",
    subtitle:
      "Solo acoustic vocalists and multilingual harmony duos for receptions, launches, and lounges.",
    badgeClass: "bg-amber-100/80 text-amber-900 ring-amber-200",
  },
  photography: {
    label: "Photography",
    subtitle:
      "Editorial artist press kits, album artwork shoots, and stage/event documentary coverage.",
    badgeClass: "bg-sky-100/80 text-sky-900 ring-sky-200",
  },
  videography: {
    label: "Videography",
    subtitle:
      "Multi-cam live music sessions, narrative brand films, and 4K event aftermovies.",
    badgeClass: "bg-emerald-100/80 text-emerald-900 ring-emerald-200",
  },
  editing: {
    label: "Editing & Post-Production",
    subtitle:
      "Colour grading, multi-cam audio sync, and vertical social cutdowns from your raw footage.",
    badgeClass: "bg-violet-100/80 text-violet-900 ring-violet-200",
  },
};
