import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { fetchAllPackages } from "@/lib/db";
import { DbStatusBanner } from "@/components/DbStatusBanner";
import { CATEGORY_META, ORDERED_CATEGORIES } from "@/lib/package-meta";
import { PackagesByCategory } from "@/components/PackagesByCategory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Packages & Wedding Bundles (Sample Pricing)",
  description:
    "Browse sample SGD packages across wedding bundles, live singing, photography, videography, and post-production editing from Talent Makers Singapore.",
};

export default async function PackagesPage() {
  const { packages, dbReady, error } = await fetchAllPackages();

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-amber-50/60 to-stone-50 dark:border-stone-800 dark:from-amber-950/25 dark:to-stone-950">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <div className="mt-4 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
              <Sparkles className="h-3.5 w-3.5" />
              Sample Pricing · Transparent SGD Rates
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
              Collective Packages &amp; Wedding Bundles
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              Thoughtfully scoped packages across all five creative disciplines—from
              multi-artist Singapore wedding bundles to standalone live vocal
              sets, portrait shoots, multi-cam sessions, and post-production
              editing.
            </p>
          </div>

          {/* Quick Category Jump Pills */}
          <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
            {ORDERED_CATEGORIES.map((category) => {
              const count = packages.filter(
                (p) => p.category === category
              ).length;
              return (
                <a
                  key={category}
                  href={`#${category}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 sm:text-sm"
                >
                  <span>{CATEGORY_META[category].label}</span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                    {count}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <DbStatusBanner
        dbReady={dbReady}
        isEmpty={dbReady && packages.length === 0}
        error={error}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {packages.length > 0 ? (
          <PackagesByCategory packages={packages} />
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
            No packages found yet. Configure{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-stone-800">
              .env.local
            </code>{" "}
            and run{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-stone-800">
              npm run seed
            </code>{" "}
            to populate all 10 sample packages.
          </div>
        )}
      </div>
    </div>
  );
}
