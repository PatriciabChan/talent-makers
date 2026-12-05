"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import type {
  Enquiry,
  Proposal,
  ServicePackage,
  Talent,
  TalentRole,
} from "@/types/models";
import { Avatar } from "./Avatar";

interface ClientWorkspaceProps {
  talents: Talent[];
  packages: ServicePackage[];
  initialEnquiries: Enquiry[];
  approvedProposals: Proposal[];
}

export function ClientWorkspace({
  talents,
  packages,
  initialEnquiries,
  approvedProposals,
}: ClientWorkspaceProps) {
  const [roleFilter, setRoleFilter] = useState<"all" | TalentRole>("all");
  const [search, setSearch] = useState("");
  const [selectedTalentIds, setSelectedTalentIds] = useState<string[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [submittedOk, setSubmittedOk] = useState(false);

  const filteredTalents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return talents.filter((t) => {
      if (roleFilter !== "all" && t.role !== roleFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.genres.join(" ")} ${t.languages.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [talents, roleFilter, search]);

  const selectedTalents = useMemo(
    () => talents.filter((t) => selectedTalentIds.includes(t.id)),
    [talents, selectedTalentIds]
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? null,
    [packages, selectedPackageId]
  );

  const toggleTalent = (id: string) => {
    setSelectedTalentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitSelection = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedOk(false);
    setSubmitting(true);

    try {
      const res = await fetch("/api/client/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          talentIds: selectedTalentIds,
          packageId: selectedPackageId || undefined,
          eventDate,
          eventLocation,
          message,
        }),
      });

      const data = (await res.json()) as {
        enquiry?: Enquiry;
        error?: string;
      };

      if (!res.ok || !data.enquiry) {
        setError(data.error || "Failed to submit selection.");
      } else {
        setEnquiries((prev) => [data.enquiry!, ...prev]);
        setSelectedTalentIds([]);
        setSelectedPackageId("");
        setEventDate("");
        setEventLocation("");
        setMessage("");
        setSubmittedOk(true);
      }
    } catch {
      setError("Network error while submitting selection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Approved Proposals Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-emerald-700" />
          <h2 className="text-xl font-bold text-stone-900">
            Approved Proposals ({approvedProposals.length})
          </h2>
        </div>

        {approvedProposals.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {approvedProposals.map((prop) => (
              <div
                key={prop.id}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-900">
                    {prop.status}
                  </span>
                  <span className="text-sm font-extrabold text-stone-900">
                    S${prop.totalPriceSGD.toLocaleString()} SGD
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-stone-900">
                  {prop.title}
                </h3>
                {prop.talentNames && prop.talentNames.length > 0 && (
                  <p className="mt-1 text-xs font-medium text-stone-700">
                    Artists: {prop.talentNames.join(", ")}
                  </p>
                )}
                {prop.packageName && (
                  <p className="mt-0.5 text-xs text-stone-600">
                    Package: {prop.packageName}
                  </p>
                )}
                <p className="mt-2 text-sm text-stone-700">{prop.notes}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-500">
            No approved proposals yet. Once an admin approves a proposal for
            your enquiry, it will appear here.
          </div>
        )}
      </section>

      {/* Build Selection + Submit Enquiry Grid */}
      <section className="grid gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Browse Talents & Package Picker */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              1. Browse &amp; Add Talents to Your Selection
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Pick one or more artists and an optional collective package, then
              submit your selection as an enquiry.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "singer", "photographer", "videographer"] as const).map(
                (r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                      roleFilter === r
                        ? "bg-stone-900 text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    {r === "all" ? "All Roles" : `${r}s`}
                  </button>
                )
              )}
            </div>

            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search artist or language..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-xs text-stone-900 focus:border-stone-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid max-h-[520px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredTalents.map((t) => {
              const selected = selectedTalentIds.includes(t.id);
              return (
                <div
                  key={t.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    selected
                      ? "border-amber-400 bg-amber-50/70"
                      : "border-stone-200 bg-white"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      name={t.name}
                      photoUrl={t.photoUrl}
                      sizeClass="h-11 w-11 text-xs"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/talent/${t.slug}`}
                        className="block truncate text-sm font-bold text-stone-900 hover:underline"
                      >
                        {t.name}
                      </Link>
                      <p className="truncate text-[11px] capitalize text-stone-500">
                        {t.role} · S${t.rateFrom}
                      </p>
                      <p className="truncate text-[11px] text-stone-400">
                        {t.languages.join(", ")}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTalent(t.id)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "bg-amber-600 text-white"
                        : "bg-stone-100 text-stone-800 hover:bg-stone-200"
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Selection Cart & Submit Form */}
        <aside className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-lg font-bold text-stone-900">
            2. Your Selection
          </h2>

          {/* Selected Talents */}
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Selected Talents ({selectedTalents.length})
            </p>
            {selectedTalents.length > 0 ? (
              <ul className="space-y-1.5">
                {selectedTalents.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-stone-800">
                      {t.name}{" "}
                      <span className="font-normal capitalize text-stone-500">
                        ({t.role})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTalent(t.id)}
                      aria-label={`Remove ${t.name}`}
                      className="text-stone-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-stone-400">
                No talents added yet. Click &ldquo;Add&rdquo; on any artist.
              </p>
            )}
          </div>

          {/* Package Dropdown */}
          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Package (optional)
            </label>
            <select
              value={selectedPackageId}
              onChange={(e) => setSelectedPackageId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 focus:border-stone-400 focus:bg-white focus:outline-none"
            >
              <option value="">-- No package selected --</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.category}] {p.name} (S${p.priceSGD})
                </option>
              ))}
            </select>
            {selectedPackage && (
              <p className="mt-1 text-[11px] font-medium text-amber-700">
                Sample pricing: S${selectedPackage.priceSGD.toLocaleString()} SGD
              </p>
            )}
          </div>

          <form onSubmit={handleSubmitSelection} className="mt-5 space-y-3 border-t border-stone-100 pt-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Venue / Location
              </label>
              <input
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                placeholder="e.g. Fullerton Hotel Singapore"
                className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Notes / Event Brief *
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share guest count, language preferences, or timing..."
                className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            {submittedOk && (
              <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Selection submitted as an enquiry!
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-4 py-3 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 text-amber-300" />
                  Submit Selection as Enquiry
                </>
              )}
            </button>
          </form>
        </aside>
      </section>

      {/* Client's Enquiries History */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-900">
          My Enquiries ({enquiries.length})
        </h2>

        {enquiries.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-900">
                    {enq.status}
                  </span>
                  <span className="font-mono text-xs text-stone-500">
                    Event: {enq.eventDate}
                  </span>
                </div>
                {enq.talentNames && enq.talentNames.length > 0 && (
                  <p className="mt-2.5 text-sm font-bold text-stone-900">
                    Talents: {enq.talentNames.join(", ")}
                  </p>
                )}
                {enq.packageName && (
                  <p className="mt-1 text-xs font-semibold text-amber-800">
                    Package: {enq.packageName}
                  </p>
                )}
                {enq.talentSlug && !enq.talentNames?.length && (
                  <p className="mt-2 text-xs font-semibold text-stone-700">
                    Artist slug: {enq.talentSlug}
                  </p>
                )}
                <p className="mt-2 text-sm text-stone-600">{enq.message}</p>
                {enq.eventLocation && (
                  <p className="mt-1.5 text-xs text-stone-400">
                    Venue: {enq.eventLocation}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-500">
            You haven&apos;t submitted any enquiries yet.
          </div>
        )}
      </section>
    </div>
  );
}
