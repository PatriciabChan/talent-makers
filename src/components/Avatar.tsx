"use client";

import { useState } from "react";

interface AvatarProps {
  name: string;
  photoUrl: string;
  sizeClass?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function Avatar({
  name,
  photoUrl,
  sizeClass = "h-14 w-14 text-base",
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  if (!photoUrl || imgError) {
    return (
      <div
        aria-label={name}
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-stone-800 font-semibold text-amber-200 ring-2 ring-stone-200 ${sizeClass}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={`${name} sample avatar`}
      onError={() => setImgError(true)}
      loading="lazy"
      className={`shrink-0 rounded-2xl object-cover ring-2 ring-stone-200 ${sizeClass}`}
    />
  );
}
