import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { saveAndDispatchConciergeEnquiry } from "@/lib/concierge-dispatch";
import { fetchAllPackages, fetchAllTalents } from "@/lib/db";
import { generateWithGemini } from "@/lib/gemini";

interface ConciergeRequestBody {
  eventDescription?: string;
  eventDate?: string;
  budgetSGD?: number;
  languages?: string[];
  clientName?: string;
  clientEmail?: string;
  autoSendEnquiry?: boolean;
}

interface GeminiConciergePayload {
  summary: string;
  recommendedTalents: Array<{ slug: string; reason: string }>;
  recommendedPackages: Array<{ id: string; reason: string }>;
  suggestedPlan: string[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ConciergeRequestBody;
    const eventDescription = body.eventDescription?.trim();
    const eventDate = body.eventDate?.trim();
    const budgetSGD =
      typeof body.budgetSGD === "number" && body.budgetSGD > 0
        ? body.budgetSGD
        : undefined;
    const preferredLanguages = Array.isArray(body.languages)
      ? body.languages
      : [];

    if (!eventDescription || eventDescription.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please describe your event in at least a short sentence (venue, vibe, roles needed).",
        },
        { status: 400 }
      );
    }

    const [talentsRes, packagesRes] = await Promise.all([
      fetchAllTalents(),
      fetchAllPackages(),
    ]);

    if (!talentsRes.dbReady || !packagesRes.dbReady) {
      return NextResponse.json(
        {
          error:
            talentsRes.error ||
            packagesRes.error ||
            "Firestore is not connected.",
        },
        { status: 500 }
      );
    }

    // Filter out talents unavailable on the requested date
    const availableTalents = eventDate
      ? talentsRes.talents.filter(
          (t) => !t.unavailableDates.includes(eventDate)
        )
      : talentsRes.talents;

    const compactTalents = availableTalents.map((t) => ({
      slug: t.slug,
      name: t.name,
      role: t.role,
      genres: t.genres,
      languages: t.languages,
      rateFromSGD: t.rateFrom,
    }));

    const compactPackages = packagesRes.packages.map((p) => ({
      id: p.id,
      category: p.category,
      name: p.name,
      priceSGD: p.priceSGD,
      rolesRequired: p.rolesRequired,
    }));

    const systemInstruction = `You are the Talent Makers Singapore AI Concierge.
Your job is to match clients with independent singers, photographers, videographers, and collective packages from the provided catalog ONLY.
Never invent slugs, names, or package IDs that are not in the catalog.
Return valid JSON matching this exact schema:
{
  "summary": "2-3 sentence tailored recommendation noting Singapore context and that rates are sample pricing",
  "recommendedTalents": [
    { "slug": "exact-slug-from-catalog", "reason": "1 concise sentence why they fit" }
  ],
  "recommendedPackages": [
    { "id": "exact-id-from-catalog", "reason": "1 concise sentence why this bundle fits" }
  ],
  "suggestedPlan": ["3-4 concise bullet tips, e.g., setlist vibe, bilingual MC timing, or photo/video coordination"]
}
Pick up to 4 talents and up to 2 packages.`;

    const userPrompt = JSON.stringify({
      clientRequest: {
        eventDescription,
        eventDate: eventDate || "Flexible / not specified",
        budgetSGD: budgetSGD || "Flexible / not specified",
        preferredLanguages,
      },
      availableTalentsCount: compactTalents.length,
      catalogTalents: compactTalents,
      catalogPackages: compactPackages,
    });

    const { text, error } = await generateWithGemini({
      systemInstruction,
      userPrompt,
      temperature: 0.4,
      jsonMode: true,
    });

    if (!text) {
      return NextResponse.json(
        { error: error || "Gemini did not return a response." },
        { status: 502 }
      );
    }

    let parsed: GeminiConciergePayload;
    try {
      parsed = JSON.parse(text) as GeminiConciergePayload;
    } catch {
      return NextResponse.json(
        { error: "Could not parse AI recommendation format. Please try again." },
        { status: 502 }
      );
    }

    const talentMap = new Map(availableTalents.map((t) => [t.slug, t]));
    const packageMap = new Map(packagesRes.packages.map((p) => [p.id, p]));

    const matchedTalents = (parsed.recommendedTalents || [])
      .map((item) => {
        const talent = talentMap.get(item.slug);
        if (!talent) return null;
        return { talent, reason: item.reason };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const matchedPackages = (parsed.recommendedPackages || [])
      .map((item) => {
        const pkg = packageMap.get(item.id);
        if (!pkg) return null;
        return { pkg, reason: item.reason };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    // Automatically send/log enquiry to matched singers' emails and/or Talent Makers (package owner)
    const sessionUser = await getCurrentUser();
    const resolvedName = body.clientName?.trim() || sessionUser?.displayName;
    const resolvedEmail = body.clientEmail?.trim() || sessionUser?.email;
    const shouldAutoSend = body.autoSendEnquiry !== false;

    let dispatchedEnquiry = null;
    if (shouldAutoSend && resolvedName && resolvedEmail) {
      dispatchedEnquiry = await saveAndDispatchConciergeEnquiry({
        clientName: resolvedName,
        clientEmail: resolvedEmail,
        clientUid: sessionUser?.uid,
        eventDate,
        eventDescription,
        summary: parsed.summary || "",
        matchedTalents,
        matchedPackages,
      });
    }

    return NextResponse.json({
      summary: parsed.summary || "",
      matchedTalents,
      matchedPackages,
      suggestedPlan: Array.isArray(parsed.suggestedPlan)
        ? parsed.suggestedPlan
        : [],
      checkedDate: eventDate || null,
      availablePoolCount: availableTalents.length,
      dispatchedEnquiry,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unexpected concierge error.",
      },
      { status: 500 }
    );
  }
}
