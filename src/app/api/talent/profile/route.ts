import { NextResponse } from "next/server";
import { verifyApiUser } from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";
import { validatePortfolioUrl } from "@/lib/portfolio-utils";
import type { PortfolioItem, PortfolioItemType } from "@/types/models";

interface UpdateTalentProfileBody {
  talentId?: string;
  bio?: string;
  genres?: string[];
  portfolioLinks?: string[];
  portfolio?: PortfolioItem[];
  rateFrom?: number;
  unavailableDates?: string[];
}

export async function PATCH(request: Request) {
  const { user, error, status } = await verifyApiUser(request, ["talent"]);
  if (!user) {
    return NextResponse.json({ error }, { status: status || 401 });
  }

  const { collections, error: dbErr } = getTypedCollections();
  if (!collections) {
    return NextResponse.json(
      { error: dbErr || "Firestore is not connected." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as UpdateTalentProfileBody;

    // Look up the talent owned by this user's verified email
    const allSnap = await collections.talents.get();
    const ownedTalent = allSnap.docs
      .map((d) => d.data())
      .find(
        (t) => t.ownerEmail?.trim().toLowerCase() === user.email.toLowerCase()
      );

    if (!ownedTalent) {
      return NextResponse.json(
        { error: "No talent profile is linked to your email." },
        { status: 404 }
      );
    }

    // Explicit ownership check if client passed talentId
    if (body.talentId && body.talentId !== ownedTalent.id) {
      return NextResponse.json(
        { error: "Forbidden: you can only edit your own talent profile." },
        { status: 403 }
      );
    }

    const bio = body.bio?.trim();
    const rateFrom = Number(body.rateFrom);
    if (!bio || Number.isNaN(rateFrom) || rateFrom <= 0) {
      return NextResponse.json(
        { error: "Please provide a valid bio and SGD starting rate." },
        { status: 400 }
      );
    }

    const cleanArray = (arr?: string[]) =>
      Array.isArray(arr)
        ? Array.from(new Set(arr.map((s) => s.trim()).filter(Boolean)))
        : [];

    const genres = cleanArray(body.genres);
    const portfolioLinks = cleanArray(body.portfolioLinks);
    const unavailableDates = cleanArray(body.unavailableDates)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort();

    // Validate structured portfolio[] items if provided
    let validatedPortfolio: PortfolioItem[] | undefined;
    if (Array.isArray(body.portfolio)) {
      validatedPortfolio = [];
      for (const rawItem of body.portfolio) {
        const type = rawItem?.type as PortfolioItemType;
        if (!["image", "video", "audio"].includes(type)) {
          return NextResponse.json(
            { error: `Invalid portfolio item type: "${String(rawItem?.type)}".` },
            { status: 400 }
          );
        }

        const check = validatePortfolioUrl(type, rawItem.url || "");
        if (!check.valid || !check.normalizedUrl) {
          return NextResponse.json(
            { error: check.error || "Invalid portfolio URL." },
            { status: 400 }
          );
        }

        const title = (rawItem.title || "").trim() || "Portfolio item";
        const caption = (rawItem.caption || "").trim();

        validatedPortfolio.push({
          type,
          url: check.normalizedUrl,
          title,
          ...(caption ? { caption } : {}),
        });
      }
    }

    await collections.talents.doc(ownedTalent.id).update({
      bio,
      genres: genres.length > 0 ? genres : ownedTalent.genres,
      portfolioLinks,
      ...(validatedPortfolio !== undefined
        ? { portfolio: validatedPortfolio }
        : {}),
      rateFrom,
      unavailableDates,
    });

    return NextResponse.json({
      updated: true,
      slug: ownedTalent.slug,
      talentId: ownedTalent.id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update profile.",
      },
      { status: 500 }
    );
  }
}
