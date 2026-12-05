import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarOff,
  Camera,
  ExternalLink,
  Film,
  Globe2,
  Mail,
  Mic2,
  Music,
  Wrench,
} from "lucide-react";
import { fetchTalentBySlug } from "@/lib/db";
import type { TalentRole } from "@/types/models";
import { Avatar } from "@/components/Avatar";
import { DbStatusBanner } from "@/components/DbStatusBanner";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { ShareProfileButton } from "@/components/ShareProfileButton";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const ROLE_LABELS: Record<TalentRole, string> = {
  singer: "Singer",
  photographer: "Photographer",
  videographer: "Videographer",
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { talent } = await fetchTalentBySlug(slug);

  if (!talent) {
    return {
      title: "Artist Not Found",
    };
  }

  return {
    title: `${talent.name} (${ROLE_LABELS[talent.role]} · Sample Profile)`,
    description: talent.bio,
    openGraph: {
      title: `${talent.name} — ${ROLE_LABELS[talent.role]} | Talent Makers Singapore`,
      description: talent.bio,
    },
  };
}

function formatPortfolioLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const cleanPath = parsed.pathname.replace(/\/$/, "");
    return `${host}${cleanPath}`;
  } catch {
    return url;
  }
}

export default async function TalentProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const { talent, dbReady, error } = await fetchTalentBySlug(slug);

  if (!dbReady) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Talent Makers
        </Link>
        <DbStatusBanner dbReady={false} error={error} />
      </div>
    );
  }

  if (!talent) {
    notFound();
  }

  const RoleIcon =
    talent.role === "singer"
      ? Mic2
      : talent.role === "photographer"
        ? Camera
        : Film;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Top Breadcrumb + Share Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#directory"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          All Collective Artists
        </Link>

        <ShareProfileButton name={talent.name} slug={talent.slug} />
      </div>

      {/* Main Profile Card */}
      <article className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        {/* Warm Accent Banner */}
        <div className="border-b border-stone-100 bg-gradient-to-r from-amber-50 via-stone-50 to-emerald-50/40 px-6 py-7 sm:px-8 sm:py-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar
                name={talent.name}
                photoUrl={talent.photoUrl}
                sizeClass="h-20 w-20 text-xl sm:h-24 sm:w-24 sm:text-2xl"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-amber-200">
                    <RoleIcon className="h-3.5 w-3.5" />
                    {ROLE_LABELS[talent.role]}
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-300">
                    Sample profile
                  </span>
                </div>

                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                  {talent.name}
                </h1>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="h-4 w-4 text-stone-400" />
                    {talent.languages.join(", ")}
                  </span>
                  <span className="font-mono text-xs text-stone-400">
                    /talent/{talent.slug}
                  </span>
                </div>
              </div>
            </div>

            {/* Rate Box */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:min-w-[200px] sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Rates starting from
              </p>
              <p className="mt-0.5 text-2xl font-extrabold text-stone-900">
                S${talent.rateFrom.toLocaleString()}{" "}
                <span className="text-xs font-semibold text-stone-500">SGD</span>
              </p>
              <p className="mt-1 inline-block rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                Sample pricing
              </p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-3">
          {/* Left / Main 2 Columns */}
          <div className="space-y-8 md:col-span-2">
            {/* Bio + Available For Badge */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                About the Artist
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-stone-700">
                {talent.bio}
              </p>

              <div className="mt-3.5 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                <span>
                  Available for: {ROLE_LABELS[talent.role]} ·{" "}
                  {talent.genres.join(", ")}
                </span>
              </div>
            </section>

            {/* Portfolio Grid */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Portfolio
                </h2>
                {talent.isSample && (
                  <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-500">
                    Sample portfolio
                  </span>
                )}
              </div>
              <PortfolioGallery
                items={talent.portfolio ?? []}
                artistName={talent.name}
                role={talent.role}
                portfolioLinks={talent.portfolioLinks}
              />
            </section>

            {/* Genres & Styles */}
            <section>
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-400">
                <Music className="h-3.5 w-3.5" />
                Genres &amp; Creative Styles
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {talent.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-200/80"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section>
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-400">
                <Wrench className="h-3.5 w-3.5" />
                Skills &amp; Capabilities
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {talent.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-medium text-stone-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Portfolio Links */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Portfolio &amp; Showreels (Sample Links)
              </h2>
              <ul className="mt-3 space-y-2">
                {talent.portfolioLinks.map((url) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-300 hover:bg-white hover:text-stone-900"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                      <span className="break-all">
                        {formatPortfolioLabel(url)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right Sidebar: Availability & Direct Enquiry */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-5">
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <CalendarOff className="h-3.5 w-3.5 text-rose-600" />
                Unavailable Dates
              </h2>
              {talent.unavailableDates.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {talent.unavailableDates.map((dateStr) => (
                    <li
                      key={dateStr}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 font-mono text-xs text-stone-700 ring-1 ring-inset ring-stone-200"
                    >
                      <span>{dateStr}</span>
                      <span className="font-sans text-[11px] font-medium text-rose-600">
                        Booked
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-stone-600">
                  No blackout dates currently listed.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-stone-900">
                Enquire &amp; Check Availability
              </h2>
              <p className="mt-1 mb-4 text-xs leading-relaxed text-stone-600">
                Planning a wedding, launch, or live showcase? Submit your date
                and venue in Singapore below.
              </p>

              <EnquiryForm
                talentSlug={talent.slug}
                talentName={talent.name}
                unavailableDates={talent.unavailableDates}
              />

              <div className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-3 text-center">
                <a
                  href={`mailto:${talent.ownerEmail}?subject=${encodeURIComponent(
                    `Talent Makers Enquiry — ${talent.name}`
                  )}`}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Or email {talent.ownerEmail}
                </a>
                <Link
                  href="/packages"
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900"
                >
                  Or bundle with a Collective Package →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
