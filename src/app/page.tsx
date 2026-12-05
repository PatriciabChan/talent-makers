import Link from "next/link";
import { ArrowRight, MapPin, Music2, Sparkles, Star } from "lucide-react";
import { fetchAllPackages, fetchAllTalents } from "@/lib/db";
import { DbStatusBanner } from "@/components/DbStatusBanner";
import { TalentCard } from "@/components/TalentCard";
import { TalentDirectory } from "@/components/TalentDirectory";
import { PackagesByCategory } from "@/components/PackagesByCategory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [talentsRes, packagesRes] = await Promise.all([
    fetchAllTalents(),
    fetchAllPackages(),
  ]);

  const { talents, dbReady, error } = talentsRes;
  const { packages } = packagesRes;

  const featuredTalents = (() => {
    const flagged = talents.filter((t) => t.featured);
    if (flagged.length > 0) return flagged.slice(0, 6);
    return talents.slice(0, 6);
  })();

  const singerCount = talents.filter((t) => t.role === "singer").length;
  const photoCount = talents.filter((t) => t.role === "photographer").length;
  const videoCount = talents.filter((t) => t.role === "videographer").length;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-amber-50/70 via-stone-50 to-stone-50 dark:border-stone-800 dark:from-amber-950/25 dark:via-stone-950 dark:to-stone-950">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-stone-700 shadow-sm dark:border-amber-500/30 dark:bg-stone-900/90 dark:text-stone-200">
              <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Independent Artist Collective · Singapore</span>
              <span className="text-stone-300 dark:text-stone-700">|</span>
              <span className="text-amber-700 dark:text-amber-300">
                Sample Profiles &amp; Pricing
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-5xl lg:text-6xl">
              Talent Makers
            </h1>
            <p className="mt-2 text-xl font-semibold text-amber-800 dark:text-amber-300 sm:text-2xl">
              Live voices &amp; visual storytellers for Singapore&apos;s most
              memorable moments.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              Connect directly with independent multilingual singers across
              English, Mandarin, Malay, and Tamil—alongside documentary
              photographers and filmmakers. No opaque agency markups.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#directory"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
              >
                <Music2 className="h-4 w-4 text-amber-300 dark:text-stone-950" />
                Explore Artist Directory
              </a>
              <Link
                href="/packages"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
              >
                View Wedding &amp; Event Packages
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/concierge"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-6 py-3.5 text-sm font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
              >
                <Sparkles className="h-4 w-4 text-amber-700 dark:text-amber-300" />
                Voice AI Concierge
              </Link>
            </div>
          </div>

          {/* Collective Stats Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/90">
              <p className="text-2xl font-extrabold text-stone-900 dark:text-white">
                {singerCount || 35}
              </p>
              <p className="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                Multilingual Singers
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/90">
              <p className="text-2xl font-extrabold text-stone-900 dark:text-white">
                {photoCount || 5}
              </p>
              <p className="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                Photographers
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/90">
              <p className="text-2xl font-extrabold text-stone-900 dark:text-white">
                {videoCount || 3}
              </p>
              <p className="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                Videographers
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/90">
              <p className="text-2xl font-extrabold text-stone-900 dark:text-white">
                {packages.length || 10}
              </p>
              <p className="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                Curated Packages (SGD)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Firestore Status Notice if not seeded or missing .env.local */}
      <DbStatusBanner
        dbReady={dbReady}
        isEmpty={dbReady && talents.length === 0 && packages.length === 0}
        error={error}
      />

      {/* Featured Talents Section */}
      {featuredTalents.length > 0 && (
        <section
          id="featured"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-16"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                Collective Spotlight
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-3xl">
                Featured Talents
              </h2>
            </div>
            <a
              href="#directory"
              className="inline-flex items-center gap-1 text-sm font-semibold text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
            >
              See all {talents.length} sample profiles
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTalents.map((talent) => (
              <TalentCard key={talent.id} talent={talent} />
            ))}
          </div>
        </section>
      )}

      {/* Full Filterable Directory Section */}
      <section
        id="directory"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-14 sm:px-6 sm:pt-20"
      >
        <div className="mb-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Browse the Collective
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-3xl">
            Filter by Role, Genre &amp; Language
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400 sm:text-base">
            Every profile below is an invented sample profile showcasing how
            Singapore independent artists appear on Talent Makers.
          </p>
        </div>

        <TalentDirectory talents={talents} />
      </section>

      {/* Packages Grouped by Category Section */}
      <section
        id="packages-section"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:px-6 sm:pt-24"
      >
        <div className="mb-10 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                Transparent Collective Bundles
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-3xl">
                Packages by Category
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
                Book a standalone live vocalist, portrait session, or multi-cam
                shoot—or combine roles with our signature Singapore wedding
                bundles. All rates shown are <strong>Sample pricing</strong> in
                SGD.
              </p>
            </div>
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300 sm:text-sm"
            >
              Open Full Packages Page
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {packages.length > 0 ? (
          <PackagesByCategory packages={packages} />
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
            No packages found in Firestore yet. Run{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-stone-800">
              npm run seed
            </code>{" "}
            to load sample packages across all 5 categories.
          </div>
        )}
      </section>
    </div>
  );
}
