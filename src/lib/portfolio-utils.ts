import type { PortfolioItemType } from "@/types/models";

/**
 * Validates a portfolio item URL on both client and server.
 */
export function validatePortfolioUrl(
  type: PortfolioItemType,
  rawUrl: string
): { valid: boolean; normalizedUrl?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "Portfolio URL cannot be empty." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: `Invalid URL format: "${trimmed}".` };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      error: `URL must start with http:// or https:// ("${trimmed}").`,
    };
  }

  const host = parsed.hostname.toLowerCase();

  if (type === "video") {
    const isYouTube =
      host === "youtu.be" ||
      host.endsWith("youtube.com") ||
      host.endsWith("youtube-nocookie.com");
    const isVimeo = host === "vimeo.com" || host.endsWith(".vimeo.com");

    if (!isYouTube && !isVimeo) {
      return {
        valid: false,
        error: `Video URL must be a YouTube or Vimeo link ("${trimmed}").`,
      };
    }
  }

  if (type === "audio") {
    const isSoundCloud =
      host === "soundcloud.com" || host.endsWith(".soundcloud.com");
    const isDirectAudio = /\.(mp3|wav|ogg|m4a|aac)(\?.*)?$/i.test(
      parsed.pathname
    );

    if (!isSoundCloud && !isDirectAudio) {
      return {
        valid: false,
        error: `Audio URL must be a SoundCloud link or direct audio file (.mp3, .wav, .ogg, .m4a): "${trimmed}".`,
      };
    }
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Converts a YouTube or Vimeo watch URL into an embeddable iframe URL.
 */
export function getVideoEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return rawUrl;
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.replace("/shorts/", "").split("/")[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const v = parsed.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }

    if (host === "vimeo.com" || host.endsWith(".vimeo.com")) {
      const match = parsed.pathname.match(/\/(\d+)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }

    return null;
  } catch {
    return null;
  }
}

export function isSoundCloudUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return host === "soundcloud.com" || host.endsWith(".soundcloud.com");
  } catch {
    return false;
  }
}
