"use client";

import { useState } from "react";
import { Check, Sparkles, Users, X } from "lucide-react";
import type { ServicePackage } from "@/types/models";
import { CATEGORY_META } from "@/lib/package-meta";
import { EnquiryForm } from "./EnquiryForm";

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
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div
        className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all hover:shadow-md ${
          isWedding
            ? "border-amber-300/90 bg-gradient-to-b from-amber-50/50 to-white dark:border-amber-500/40 dark:from-amber-950/30 dark:to-stone-900"
            : "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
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
            <span className="rounded-md bg-amber-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
              Sample pricing
            </span>
          </div>

          <h3 className="mt-4 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100">
            {pkg.name}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            {pkg.description}
          </p>

          {/* Roles Required Pill */}
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
            <Users className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
            <span>Crew: {formatRolesSummary(pkg)}</span>
          </div>

          {/* Includes list */}
          <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-4 dark:border-stone-800">
            {pkg.includes.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-stone-700 dark:text-stone-300"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Price Footer */}
        <div className="mt-6 flex items-end justify-between border-t border-stone-100 pt-4 dark:border-stone-800">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                S${pkg.priceSGD.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                SGD
              </span>
            </div>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Sample pricing · No GST markup
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
          >
            Enquire
          </button>
        </div>
      </div>

      {/* Package Enquiry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${pkg.id}`}
        >
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close enquiry modal"
              className="absolute right-4 top-4 rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
              Sample pricing · S${pkg.priceSGD.toLocaleString()} SGD
            </span>
            <h3
              id={`modal-title-${pkg.id}`}
              className="mt-2 pr-6 text-lg font-bold text-stone-900"
            >
              {pkg.name}
            </h3>
            <p className="mt-1 mb-4 text-xs text-stone-500">
              Your enquiry will be saved directly to Talent Makers.
            </p>

            <EnquiryForm packageId={pkg.id} packageName={pkg.name} />
          </div>
        </div>
      )}
    </>
  );
}
