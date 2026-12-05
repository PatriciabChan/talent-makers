import { NextResponse } from "next/server";
import { getTypedCollections } from "@/lib/db";
import type { TalentRole } from "@/types/models";

interface CreateTalentBody {
  name?: string;
  role?: TalentRole;
  bio?: string;
  genres?: string[];
  languages?: string[];
  skills?: string[];
  portfolioLinks?: string[];
  rateFrom?: number;
  ownerEmail?: string;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ROLE_BG_COLORS: Record<TalentRole, string> = {
  singer: "b45309",
  photographer: "0369a1",
  videographer: "047857",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateTalentBody;
    const name = body.name?.trim();
    const role = body.role;
    const bio = body.bio?.trim();
    const ownerEmail = body.ownerEmail?.trim().toLowerCase();
    const rateFrom = Number(body.rateFrom);

    if (
      !name ||
      !role ||
      !["singer", "photographer", "videographer"].includes(role) ||
      !bio ||
      !ownerEmail ||
      Number.isNaN(rateFrom) ||
      rateFrom <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, role, bio, valid SGD starting rate, and contact email.",
        },
        { status: 400 }
      );
    }

    const { collections, error } = getTypedCollections();
    if (!collections) {
      return NextResponse.json(
        { error: error || "Firestore is not connected." },
        { status: 500 }
      );
    }

    const baseSlug = slugify(name) || `artist-${Date.now()}`;
    let slug = baseSlug;

    const existing = await collections.talents
      .where("slug", "==", slug)
      .limit(1)
      .get();
    if (!existing.empty) {
      slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const cleanArray = (arr?: string[]) =>
      Array.isArray(arr)
        ? arr.map((item) => item.trim()).filter(Boolean)
        : [];

    const genres = cleanArray(body.genres);
    const languages = cleanArray(body.languages);
    const skills = cleanArray(body.skills);
    const portfolioLinks = cleanArray(body.portfolioLinks);

    const docRef = collections.talents.doc(slug);
    const photoUrl = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
      name
    )}&backgroundColor=${ROLE_BG_COLORS[role]}&textColor=ffffff&fontSize=40`;

    await docRef.set({
      id: slug,
      slug,
      name,
      role,
      bio,
      genres: genres.length > 0 ? genres : ["Contemporary"],
      languages: languages.length > 0 ? languages : ["English"],
      skills: skills.length > 0 ? skills : ["Live Events"],
      portfolioLinks,
      rateFrom,
      unavailableDates: [],
      ownerEmail,
      photoUrl,
      featured: false,
      isSample: false,
    });

    return NextResponse.json({ id: slug, slug }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create artist profile.",
      },
      { status: 500 }
    );
  }
}
