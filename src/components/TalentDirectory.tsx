"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { Talent, TalentRole } from "@/types/models";
import { TalentCard } from "./TalentCard";

interface TalentDirectoryProps {
  talents: Talent[];
}

const ROLE_TABS: { value: "all" | TalentRole; label: string }[] = [
  { value: "all", label: "All Artists" },
  { value: "singer", label: "Singers" },
  { value: "photographer", label: "Photographers" },
  { value: "videographer", label: "Videographers" },
];

export function TalentDirectory({ talents }: TalentDirectoryProps) {
  const [selectedRole, setSelectedRole] = useState<"all" | TalentRole>("all");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Role counts
  const roleCounts = useMemo(() => {
    const counts: Record<"all" | TalentRole, number> = {
      all: talents.length,
      singer: 0,
      photographer: 0,
      videographer: 0,
    };
    for (const t of talents) {
      counts[t.role] += 1;
    }
    return counts;
  }, [talents]);

  // Available genres scoped to the selected role so filter pills stay relevant
  const availableGenres = useMemo(() => {
    const subset =
      selectedRole === "all"
        ? talents
        : talents.filter((t) => t.role === selectedRole);
    const set = new Set<string>();
    for (const t of subset) {
      for (const g of t.genres) {
        set.add(g);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [talents, selectedRole]);

  // Available languages across collective
  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    for (const t of talents) {
      for (const l of t.languages) {
        set.add(l);
      }
    }
    const priority = ["English", "Mandarin", "Malay", "Tamil"];
    return Array.from(set).sort((a, b) => {
      const idxA = priority.indexOf(a);
      const idxB = priority.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [talents]);

  const handleRoleChange = (role: "all" | TalentRole) => {
    setSelectedRole(role);
    setSelectedGenre("all");
  };

  const filteredTalents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return talents.filter((t) => {
      if (selectedRole !== "all" && t.role !== selectedRole) return false;
      if (selectedGenre !== "all" && !t.genres.includes(selectedGenre)) {
        return false;
      }
      if (selectedLanguage !== "all" && !t.languages.includes(selectedLanguage)) {
        return false;
      }
      if (q) {
        const haystack = [
          t.name,
          t.role,
          t.bio,
          ...t.genres,
          ...t.languages,
          ...t.skills,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [talents, selectedRole, selectedGenre, selectedLanguage, searchQuery]);

  const hasActiveFilters =
    selectedRole !== "all" ||
    selectedGenre !== "all" ||
    selectedLanguage !== "all" ||
    searchQuery.trim() !== "";

  const resetFilters = () => {
    setSelectedRole("all");
    setSelectedGenre("all");
    setSelectedLanguage("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Role Segmented Tabs */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:pb-0">
            {ROLE_TABS.map((tab) => {
              const active = selectedRole === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => handleRoleChange(tab.value)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-stone-900 text-white shadow-sm dark:bg-amber-400 dark:text-stone-950"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      active
                        ? "bg-white/20 text-white dark:bg-stone-950/20 dark:text-stone-950"
                        : "bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300"
                    }`}
                  >
                    {roleCounts[tab.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Language Select */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, skill, genre..."
                aria-label="Search artists"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:border-stone-500"
              />
            </div>

            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              aria-label="Filter by language"
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 focus:border-stone-400 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <option value="all">All Languages</option>
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Genre Pills Row */}
        {availableGenres.length > 0 && (
          <div className="mt-4 border-t border-stone-100 pt-3.5 dark:border-stone-800">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filter by Genre / Style
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 dark:text-amber-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset filters
                </button>
              )}
            </div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedGenre("all")}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedGenre === "all"
                    ? "bg-amber-600 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                All Genres
              </button>
              {availableGenres.map((genre) => {
                const active = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() =>
                      setSelectedGenre(active ? "all" : genre)
                    }
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-amber-600 text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Result Count Summary */}
      <div className="flex items-center justify-between px-1 text-xs font-medium text-stone-500 dark:text-stone-400 sm:text-sm">
        <p>
          Showing <strong className="text-stone-900 dark:text-stone-100">{filteredTalents.length}</strong>{" "}
          of {talents.length} sample artist profiles
        </p>
      </div>

      {/* Grid or Empty State */}
      {filteredTalents.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTalents.map((talent) => (
            <TalentCard key={talent.id} talent={talent} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-stone-900">
            No matching sample profiles found
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your genre, language, or search filters to explore all
            collective artists.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );
}
