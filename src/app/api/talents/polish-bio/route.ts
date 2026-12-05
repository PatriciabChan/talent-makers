import { NextResponse } from "next/server";
import { verifyApiUser } from "@/lib/auth-server";
import { generateWithGemini } from "@/lib/gemini";
import type { TalentRole } from "@/types/models";

interface PolishBioRequest {
  name?: string;
  role?: TalentRole;
  roughNotes?: string;
  languages?: string[];
}

export async function POST(request: Request) {
  const { user, error: authErr, status } = await verifyApiUser(request);
  if (!user) {
    return NextResponse.json({ error: authErr }, { status: status || 401 });
  }

  try {
    const body = (await request.json()) as PolishBioRequest;
    const name = body.name?.trim() || "This artist";
    const role = body.role || "singer";
    const roughNotes = body.roughNotes?.trim();
    const languages = Array.isArray(body.languages) ? body.languages : [];

    if (!roughNotes || roughNotes.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please enter a few rough notes about your style, experience, or events first.",
        },
        { status: 400 }
      );
    }

    const systemInstruction = `You are an editorial copywriter for Talent Makers, an independent artist collective in Singapore (singers, photographers, videographers).
Turn the artist's rough notes into a warm, concise 2-sentence third-person bio, plus relevant genres and practical skills.
Return valid JSON matching this exact schema:
{
  "polishedBio": "2 concise, natural sentences suitable for a Singapore client-facing profile",
  "suggestedGenres": ["3 to 4 concise genre/style tags"],
  "suggestedSkills": ["3 to 4 practical skills"]
}`;

    const userPrompt = JSON.stringify({
      artistName: name,
      role,
      languages,
      roughNotes,
    });

    const { text, error } = await generateWithGemini({
      systemInstruction,
      userPrompt,
      temperature: 0.6,
      jsonMode: true,
    });

    if (!text) {
      return NextResponse.json(
        { error: error || "Gemini could not polish bio." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(text) as {
      polishedBio?: string;
      suggestedGenres?: string[];
      suggestedSkills?: string[];
    };

    return NextResponse.json({
      polishedBio: parsed.polishedBio || roughNotes,
      suggestedGenres: Array.isArray(parsed.suggestedGenres)
        ? parsed.suggestedGenres
        : [],
      suggestedSkills: Array.isArray(parsed.suggestedSkills)
        ? parsed.suggestedSkills
        : [],
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to polish bio with AI.",
      },
      { status: 500 }
    );
  }
}
