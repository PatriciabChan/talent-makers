import Link from "next/link";
import { ArrowUpRight, Camera, Film, Globe2, Mic2 } from "lucide-react";
import type { Talent, TalentRole } from "@/types/models";
import { Avatar } from "./Avatar";

const ROLE_META: Record<
  TalentRole,
  { label: string; badgeClass: string; Icon: typeof Mic2 }
> = {
  singer: {
    label: "Singer",
    badgeClass:
      "bg-amber-100/80 text-amber-900 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
    Icon: Mic2,
  },
  photographer: {
    label: "Photographer",
    badgeClass:
      "bg-sky-100/80 text-sky-900 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
    Icon: Camera,
  },
  videographer: {
    label: "Videographer",
    badgeClass:
      "bg-emerald-100/80 text-emerald-900 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
    Icon: Film,
  },
};

export function TalentCard({ talent }: { talent: Talent }) {
  const roleInfo = ROLE_META[talent.role];
  const RoleIcon = roleInfo.Icon;

  return (
    <Link
      href={`/talent/${talent.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/90 dark:hover:border-stone-700"
    >
      <div>
        {/* Top badges */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${roleInfo.badgeClass}`}
          >
            <RoleIcon className="h-3.5 w-3.5" />
            {roleInfo.label}
          </span>
          {talent.isSample !== false && (
            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 ring-1 ring-inset ring-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:ring-stone-700">
              Sample profile
            </span>
          )}
        </div>

        {/* Identity */}
        <div className="flex items-center gap-3.5">
          <Avatar
            name={talent.name}
            photoUrl={talent.photoUrl}
            sizeClass="h-14 w-14 text-sm"
          />
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-stone-900 group-hover:text-amber-800 dark:text-stone-100 dark:group-hover:text-amber-300">
              {talent.name}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <Globe2 className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span className="truncate">{talent.languages.join(" · ")}</span>
            </div>
          </div>
        </div>

        {/* Bio excerpt */}
        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          {talent.bio}
        </p>

        {/* Genres */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {talent.genres.slice(0, 3).map((genre) => (
            <span
              key={genre}
              className="rounded-lg bg-stone-100/90 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>

      {/* Footer pricing + CTA */}
      <div className="mt-5 flex items-end justify-between border-t border-stone-100 pt-3.5 dark:border-stone-800">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
            From SGD {talent.rateFrom.toLocaleString()}
          </p>
          <span className="inline-block text-[11px] font-semibold text-amber-700 dark:text-amber-400">
            Sample pricing
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 transition-transform group-hover:translate-x-0.5 dark:text-stone-200">
          View profile
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
