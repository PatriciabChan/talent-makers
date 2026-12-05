"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import type { TalentRole } from "@/types/models";

const LANGUAGE_CHOICES = [
  "English",
  "Mandarin",
  "Malay",
  "Tamil",
  "Cantonese",
  "Hokkien",
  "Hindi",
];

export function CreateTalentProfileForm({
  defaultName,
  userEmail,
}: {
  defaultName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [role, setRole] = useState<TalentRole>("singer");
  const [rateFrom, setRateFrom] = useState("450");
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [bio, setBio] = useState("");
  const [genresText, setGenresText] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [portfolioText, setPortfolioText] = useState("");

  const [polishing, setPolishing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handlePolishWithGemini = async () => {
    setError(null);
    setPolishing(true);
    try {
      const res = await fetch("/api/talents/polish-bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || defaultName,
          role,
          roughNotes: bio,
          languages,
        }),
      });
      const data = (await res.json()) as {
        polishedBio?: string;
        suggestedGenres?: string[];
        suggestedSkills?: string[];
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not polish bio with Gemini.");
      } else {
        if (data.polishedBio) setBio(data.polishedBio);
        if (data.suggestedGenres?.length && !genresText.trim()) {
          setGenresText(data.suggestedGenres.join(", "));
        }
        if (data.suggestedSkills?.length && !skillsText.trim()) {
          setSkillsText(data.suggestedSkills.join(", "));
        }
      }
    } catch {
      setError("Network error while calling Gemini bio polisher.");
    } finally {
      setPolishing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/talents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          bio,
          rateFrom: Number(rateFrom),
          languages,
          genres: genresText.split(","),
          skills: skillsText.split(","),
          portfolioLinks: portfolioText.split(/\r?\n|,/),
        }),
      });

      const data = (await res.json()) as { slug?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to create artist profile.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="border-b border-stone-100 pb-4">
        <h2 className="text-lg font-bold text-stone-900">
          Create Your Artist Profile
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          This profile will be tied directly to your account (
          <span className="font-mono">{userEmail}</span>).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Stage / Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Primary Role *
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as TalentRole)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          >
            <option value="singer">Singer</option>
            <option value="photographer">Photographer</option>
            <option value="videographer">Videographer</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Starting Rate (SGD) *
          </label>
          <input
            type="number"
            required
            min={50}
            step={10}
            value={rateFrom}
            onChange={(e) => setRateFrom(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          Languages *
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {LANGUAGE_CHOICES.map((lang) => {
            const active = languages.includes(lang);
            return (
              <button
                key={lang}
                type="button"
                onClick={() => toggleLanguage(lang)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Artist Bio (or rough notes to polish) *
          </label>
          <button
            type="button"
            onClick={handlePolishWithGemini}
            disabled={polishing}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-300 transition hover:bg-amber-200 disabled:opacity-60"
          >
            {polishing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Polishing...
              </>
            ) : (
              <>
                <Wand2 className="h-3.5 w-3.5" />
                Polish Bio &amp; Suggest Tags with Gemini
              </>
            )}
          </button>
        </div>
        <textarea
          rows={3}
          required
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Write rough notes about your craft, experience, and languages..."
          className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Genres (comma-separated)
          </label>
          <input
            type="text"
            value={genresText}
            onChange={(e) => setGenresText(e.target.value)}
            placeholder="Jazz, Acoustic, Mandopop"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Lead Vocals, Acoustic Guitar"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          Linktree / Instagram / Portfolio Links
        </label>
        <textarea
          rows={2}
          value={portfolioText}
          onChange={(e) => setPortfolioText(e.target.value)}
          placeholder="https://linktr.ee/yourname or https://instagram.com/yourhandle"
          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating Profile...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-amber-300" />
            Create Artist Profile
          </>
        )}
      </button>
    </form>
  );
}
