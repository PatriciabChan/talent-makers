import type { ServicePackage } from "@/types/models";
import { CATEGORY_META, ORDERED_CATEGORIES } from "@/lib/package-meta";
import { PackageCard } from "./PackageCard";

export { ORDERED_CATEGORIES };

interface PackagesByCategoryProps {
  packages: ServicePackage[];
}

export function PackagesByCategory({ packages }: PackagesByCategoryProps) {
  return (
    <div className="space-y-14">
      {ORDERED_CATEGORIES.map((category) => {
        const items = packages.filter((p) => p.category === category);
        if (items.length === 0) return null;

        const meta = CATEGORY_META[category];

        return (
          <section
            key={category}
            id={category}
            className="scroll-mt-24 space-y-5"
          >
            <div className="flex flex-col gap-1 border-b border-stone-200 pb-4 dark:border-stone-800 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-2xl">
                  {meta.label}
                </h3>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {meta.subtitle}
                </p>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                {items.length} {items.length === 1 ? "package" : "packages"} ·
                Sample pricing
              </span>
            </div>

            <div
              className={`grid gap-5 ${
                items.length >= 3
                  ? "md:grid-cols-2 lg:grid-cols-3"
                  : "md:grid-cols-2"
              }`}
            >
              {items.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
