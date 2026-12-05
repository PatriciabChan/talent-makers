"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type {
  PortfolioItem,
  PortfolioItemType,
  Talent,
} from "@/types/models";
import { validatePortfolioUrl } from "@/lib/portfolio-utils";

export function TalentDashboardForm({ talent }: { talent: Talent }) {
  const [bio, setBio] = useState(talent.bio);
  const [genresText, setGenresText] = useState(talent.genres.join(", "));
  const [linksText, setLinksText] = useState(talent.portfolioLinks.join("\n"));
  const [rateFrom, setRateFrom] = useState(String(talent.rateFrom));
  const [unavailableDates, setUnavailableDates] = useState<string[]>(
    talent.unavailableDates
  );
  const [newDate, setNewDate] = useState("");
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(
    talent.portfolio ?? []
  );
  const [newItemType, setNewItemType] = useState<PortfolioItemType>("image");
  const [newItemUrl, setNewItemUrl] = useState("");
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemCaption, setNewItemCaption] = useState("");
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddPortfolioItem = () => {
    setPortfolioError(null);
    const check = validatePortfolioUrl(newItemType, newItemUrl);
    if (!check.valid || !check.normalizedUrl) {
      setPortfolioError(check.error || "Please enter a valid URL.");
      return;
    }

    const item: PortfolioItem = {
      type: newItemType,
      url: check.normalizedUrl,
      title: newItemTitle.trim() || `${newItemType.toUpperCase()} Showcase`,
      ...(newItemCaption.trim() ? { caption: newItemCaption.trim() } : {}),
    };

    setPortfolio((prev) => [...prev, item]);
    setNewItemUrl("");
    setNewItemTitle("");
    setNewItemCaption("");
  };

  const movePortfolioItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= portfolio.length) return;
    setPortfolio((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removePortfolioItem = (index: number) => {
    setPortfolio((prev) => prev.filter((_, i) => i !== index));
  };

  const addDate = () => {
    if (!newDate || !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return;
    if (!unavailableDates.includes(newDate)) {
      setUnavailableDates((prev) => [...prev, newDate].sort());
    }
    setNewDate("");
  };

  const removeDate = (dateStr: string) => {
    setUnavailableDates((prev) => prev.filter((d) => d !== dateStr));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    try {
      const res = await fetch("/api/talent/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          talentId: talent.id,
          bio,
          genres: genresText.split(","),
          portfolioLinks: linksText.split(/\r?\n|,/),
          portfolio,
          rateFrom: Number(rateFrom),
          unavailableDates,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save changes.");
      } else {
        setSaved(true);
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">
            Edit Your Public Profile
          </h2>
          <p className="text-xs text-stone-500">
            Signed in as owner:{" "}
            <span className="font-mono">{talent.ownerEmail}</span>
          </p>
        </div>
        <Link
          href={`/talent/${talent.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
        >
          View Public Profile
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          Bio *
        </label>
        <textarea
          rows={3}
          required
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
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
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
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
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          Portfolio Links (one URL per line)
        </label>
        <textarea
          rows={2}
          value={linksText}
          onChange={(e) => setLinksText(e.target.value)}
          className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-stone-50 p-3.5 font-mono text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
        />
      </div>

      {/* Portfolio Media Manager */}
      <div className="space-y-4 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            Portfolio Media ({portfolio.length})
          </h3>
          <p className="text-xs text-stone-500">
            Add images, YouTube/Vimeo videos, or SoundCloud/audio URLs. Drag or
            use arrows to reorder.
          </p>
        </div>

        {/* Add New Portfolio Item */}
        <div className="grid gap-2.5 sm:grid-cols-4">
          <select
            value={newItemType}
            onChange={(e) =>
              setNewItemType(e.target.value as PortfolioItemType)
            }
            aria-label="Portfolio item type"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-stone-400 focus:outline-none"
          >
            <option value="image">Image URL</option>
            <option value="video">Video (YouTube / Vimeo)</option>
            <option value="audio">Audio (SoundCloud / MP3)</option>
          </select>

          <input
            type="url"
            value={newItemUrl}
            onChange={(e) => setNewItemUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:outline-none sm:col-span-3"
          />

          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            placeholder="Title (e.g. Live Acoustic Reel)"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:outline-none sm:col-span-2"
          />

          <input
            type="text"
            value={newItemCaption}
            onChange={(e) => setNewItemCaption(e.target.value)}
            placeholder="Short caption (optional)"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:outline-none sm:col-span-2"
          />
        </div>

        {portfolioError && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {portfolioError}
          </p>
        )}

        <button
          type="button"
          onClick={handleAddPortfolioItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
        >
          <Plus className="h-3.5 w-3.5 text-amber-300" />
          Add Portfolio Item
        </button>

        {/* Existing Portfolio Items List */}
        {portfolio.length > 0 && (
          <ul className="space-y-2 pt-2">
            {portfolio.map((item, idx) => (
              <li
                key={`${item.url}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                      {item.type}
                    </span>
                    <span className="truncate text-xs font-bold text-stone-900">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-stone-500">
                    {item.url}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePortfolioItem(idx, -1)}
                    aria-label="Move up"
                    className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === portfolio.length - 1}
                    onClick={() => movePortfolioItem(idx, 1)}
                    aria-label="Move down"
                    className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePortfolioItem(idx)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          Unavailable Dates (YYYY-MM-DD)
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={addDate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-200"
          >
            <CalendarPlus className="h-4 w-4" />
            Add Blackout Date
          </button>
        </div>

        {unavailableDates.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {unavailableDates.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-xs text-stone-700"
              >
                {d}
                <button
                  type="button"
                  onClick={() => removeDate(d)}
                  aria-label={`Remove ${d}`}
                  className="text-stone-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Profile saved to Firestore!
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4 text-amber-300" />
            Save Profile Changes
          </>
        )}
      </button>
    </form>
  );
}
