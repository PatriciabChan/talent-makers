import { loadGeminiApiKey } from "./env";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

interface GeminiGenerateOptions {
  systemInstruction: string;
  userPrompt: string;
  temperature?: number;
  jsonMode?: boolean;
}

/**
 * Calls the Gemini REST API on the server using GEMINI_API_KEY from .env.local.
 */
export async function generateWithGemini({
  systemInstruction,
  userPrompt,
  temperature = 0.5,
  jsonMode = true,
}: GeminiGenerateOptions): Promise<{
  text: string | null;
  error?: string;
}> {
  const { apiKey, error } = loadGeminiApiKey();
  if (!apiKey) {
    return { text: null, error };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature,
          ...(jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        text: null,
        error: `Gemini API returned ${res.status}: ${errBody.slice(0, 300)}`,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() || null;

    if (!text) {
      return { text: null, error: "Gemini returned an empty response." };
    }

    return { text };
  } catch (err) {
    return {
      text: null,
      error:
        err instanceof Error ? err.message : "Failed to call Gemini API.",
    };
  }
}
