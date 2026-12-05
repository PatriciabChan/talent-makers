"use client";

import { useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Link2,
  Music,
  X,
  ZoomIn,
} from "lucide-react";
import type { PortfolioItem, TalentRole } from "@/types/models";
import { getVideoEmbedUrl, isSoundCloudUrl } from "@/lib/portfolio-utils";

interface PortfolioGalleryProps {
  items: PortfolioItem[];
  artistName: string;
  role: TalentRole;
  portfolioLinks?: string[];
}

export function PortfolioGallery({
  items,
  artistName,
  role,
  portfolioLinks = [],
}: PortfolioGalleryProps) {
  const imageItems = items.filter((item) => item.type === "image");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const hasVideoOrAudio = items.some(
    (item) => item.type === "video" || item.type === "audio"
  );

  const linktreeUrl = portfolioLinks.find((u) =>
    u.toLowerCase().includes("linktr.ee")
  );
  const instagramUrl = portfolioLinks.find((u) =>
    u.toLowerCase().includes("instagram.com")
  );

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center text-xs text-stone-500">
        No portfolio media added yet.
      </div>
    );
  }

  const activeImage =
    lightboxIndex !== null ? imageItems[lightboxIndex] ?? null : null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item, idx) => {
          if (item.type === "video") {
            const embedUrl = getVideoEmbedUrl(item.url);
            return (
              <div
                key={`${item.url}-${idx}`}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
              >
                {embedUrl ? (
                  <div className="aspect-video w-full bg-stone-900">
                    <iframe
                      src={embedUrl}
                      title={item.title || `${artistName} video`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center bg-stone-100 p-4 text-center">
                    <Film className="h-6 w-6 text-stone-400" />
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 underline"
                    >
                      Watch Video
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {item.title}
                    </p>
                    <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      Video
                    </span>
                  </div>
                  {item.caption && (
                    <p className="mt-1 text-xs text-stone-600">{item.caption}</p>
                  )}
                </div>
              </div>
            );
          }

          if (item.type === "audio") {
            const soundCloud = isSoundCloudUrl(item.url);
            return (
              <div
                key={`${item.url}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Music className="h-4 w-4 text-amber-700" />
                      <p className="text-sm font-bold text-stone-900">
                        {item.title}
                      </p>
                    </div>
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                      Audio
                    </span>
                  </div>
                  {item.caption && (
                    <p className="mt-1 text-xs text-stone-600">{item.caption}</p>
                  )}
                </div>

                <div className="mt-3">
                  {soundCloud ? (
                    <iframe
                      title={item.title || `${artistName} audio`}
                      width="100%"
                      height="116"
                      allow="autoplay"
                      src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(
                        item.url
                      )}&color=%23b45309&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`}
                      className="rounded-xl"
                    />
                  ) : (
                    <audio controls className="w-full" src={item.url}>
                      Your browser does not support audio playback.
                    </audio>
                  )}
                </div>
              </div>
            );
          }

          // Image item with Lightbox trigger
          const imgIdx = imageItems.indexOf(item);
          return (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setLightboxIndex(imgIdx >= 0 ? imgIdx : 0)}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:border-stone-300 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.title || `${artistName} sample portfolio`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-stone-900/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                  <ZoomIn className="h-3 w-3" />
                  View
                </span>
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-stone-900">
                    {item.title}
                  </p>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-stone-600">
                    <ImageIcon className="h-2.5 w-2.5" />
                    Image
                  </span>
                </div>
                {item.caption && (
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          );
        })}

        {/* Role-specific placeholder / direct link card */}
        {role === "singer" && !hasVideoOrAudio && (
          <div className="flex flex-col justify-between rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-5 sm:col-span-2">
            <div>
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-amber-700" />
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Sample: Streaming &amp; Linktree Placeholders
                </p>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">
                Singers can connect their music channels or link directly to
                their Linktree hub.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  "YouTube",
                  "Spotify",
                  "SoundCloud",
                  "Apple Music",
                  "TikTok",
                  "Linktree",
                ].map((provider) => (
                  <span
                    key={provider}
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700"
                  >
                    {provider}
                  </span>
                ))}
              </div>
            </div>

            {linktreeUrl && (
              <div className="mt-4">
                <a
                  href={linktreeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
                >
                  <Link2 className="h-3.5 w-3.5 text-emerald-300" />
                  Open Sample Linktree
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}

        {(role === "photographer" || role === "videographer") && (
          <div className="flex flex-col justify-between rounded-2xl border border-dashed border-sky-300 bg-sky-50/60 p-5">
            <div>
              <div className="flex items-center gap-2">
                {role === "photographer" ? (
                  <Camera className="h-4 w-4 text-sky-700" />
                ) : (
                  <Film className="h-4 w-4 text-sky-700" />
                )}
                <p className="text-xs font-bold uppercase tracking-wider text-sky-900">
                  Instagram Portfolio (IG)
                </p>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">
                View {artistName}&apos;s latest visual work and reels directly on
                Instagram (sample link).
              </p>
            </div>

            {instagramUrl && (
              <div className="mt-4">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
                >
                  Open Instagram (IG)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Image Lightbox Modal */}
      {activeImage && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-stone-900 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-10 rounded-full bg-stone-900/80 p-2 text-white hover:bg-stone-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[72vh] items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage.url}
                alt={activeImage.title}
                className="max-h-[72vh] w-auto object-contain"
              />

              {imageItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + imageItems.length) %
                          imageItems.length
                      )
                    }
                    className="absolute left-3 rounded-full bg-stone-900/75 p-2 text-white hover:bg-stone-800"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % imageItems.length)
                    }
                    className="absolute right-3 rounded-full bg-stone-900/75 p-2 text-white hover:bg-stone-800"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-sm font-bold">{activeImage.title}</p>
                {activeImage.caption && (
                  <p className="mt-0.5 text-xs text-stone-300">
                    {activeImage.caption}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-xs text-stone-400">
                {lightboxIndex + 1} / {imageItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
