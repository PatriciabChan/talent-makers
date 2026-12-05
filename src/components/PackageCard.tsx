import { Check, Sparkles, Users } from "lucide-react";
import type { PackageCategory, ServicePackage } from "@/types/models";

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

function formatRolesSummary(pkg: ServicePackage): string {
  const parts: string[] = [];
  const { singer, photographer, videographer } = pkg.rolesRequired;
  if (singer > 0) {
    parts.push(`${singer} ${singer === 1 ? "Singer" : "Singers"}`);
  }
  if (photographer > 0) {
    parts.push(
      `${photographer} ${photographer === 1 ? "Photographer" : "Photographers"}`
    );
  }
  if (videographer > 0) {
    parts.push(
      `${videographer} ${videographer === 1 ? "Videographer" : "Videographers"}`
    );
  }
  if (parts.length === 0) {
    return "Post-Production Studio Lead";
  }
  return parts.join(" · ");
}

export function PackageCard({ pkg }: { pkg: ServicePackage }) {
  const meta = CATEGORY_META[pkg.category];
  const isWedding = pkg.category === "wedding";

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all ${
        isWedding
          ? "border-amber-300/90 bg-gradient-to-b from-amber-50/50 to-white"
          : "border-stone-200 bg-white"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${meta.badgeClass}`}
          >
            {isWedding && <Sparkles className="h-3 w-3" />}
            {meta.label}
          </span>
          <span className="rounded-md bg-amber-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-200">
            Sample pricing
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-stone-900">
          {pkg.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {pkg.description}
        </p>

        {/* Roles Required Pill */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700">
          <Users className="h-3.5 w-3.5 text-stone-500" />
          <span>Crew: {formatRolesSummary(pkg)}</span>
        </div>

        {/* Includes list */}
        <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-4">
          {pkg.includes.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm text-stone-700"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Footer */}
      <div className="mt-6 flex items-end justify-between border-t border-stone-100 pt-4">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold tracking-tight text-stone-900">
              S${pkg.priceSGD.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-stone-500">SGD</span>
          </div>
          <p className="text-xs font-semibold text-amber-700">
            Sample pricing · No GST markup
          </p>
        </div>

        <a
          href={`mailto:hello@sample.talentmakers.sg?subject=${encodeURIComponent(
            `Package Enquiry: ${pkg.name}`
          )}`}
          className="rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
        >
          Enquire
        </a>
      </div>
    </div>
  );
}
