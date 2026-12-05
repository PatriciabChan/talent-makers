import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

export interface FirebaseEnvConfig {
  projectId: string;
  clientEmail?: string;
  privateKey?: string;
  emulatorHost?: string;
}

/**
 * Reads configuration strictly from `.env.local` in the project root.
 * Does not fall back to `.env` or unrelated ambient environment variables.
 */
export function loadEnvLocalConfig(): {
  config: FirebaseEnvConfig | null;
  error?: string;
} {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");

  if (!fs.existsSync(envLocalPath)) {
    return {
      config: null,
      error:
        "Missing .env.local file. Copy .env.local.example to .env.local and add your Firebase Admin credentials.",
    };
  }

  const raw = fs.readFileSync(envLocalPath, "utf8");
  const parsed = dotenv.parse(raw);

  const emulatorHost = parsed.FIRESTORE_EMULATOR_HOST?.trim() || undefined;

  // Support optional JSON service account string in .env.local
  if (parsed.FIREBASE_SERVICE_ACCOUNT_KEY?.trim()) {
    try {
      const sa = JSON.parse(parsed.FIREBASE_SERVICE_ACCOUNT_KEY) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };
      if (!sa.project_id) {
        return {
          config: null,
          error:
            "FIREBASE_SERVICE_ACCOUNT_KEY in .env.local is missing project_id.",
        };
      }
      return {
        config: {
          projectId: sa.project_id,
          clientEmail: sa.client_email,
          privateKey: sa.private_key?.replace(/\\n/g, "\n"),
          emulatorHost,
        },
      };
    } catch {
      return {
        config: null,
        error:
          "FIREBASE_SERVICE_ACCOUNT_KEY in .env.local is not valid JSON.",
      };
    }
  }

  const projectId = parsed.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = parsed.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = parsed.FIREBASE_PRIVATE_KEY
    ? parsed.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  if (!projectId || projectId === "your-firebase-project-id") {
    return {
      config: null,
      error:
        "FIREBASE_PROJECT_ID is not configured in .env.local. Update .env.local with your Firebase project credentials.",
    };
  }

  if (!emulatorHost && (!clientEmail || !privateKey)) {
    return {
      config: null,
      error:
        "FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY are required in .env.local (unless FIRESTORE_EMULATOR_HOST is set in .env.local).",
    };
  }

  return {
    config: {
      projectId,
      clientEmail,
      privateKey,
      emulatorHost,
    },
  };
}

/**
 * Reads GEMINI_API_KEY strictly from `.env.local` in the project root.
 */
export function loadGeminiApiKey(): { apiKey: string | null; error?: string } {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envLocalPath)) {
    return {
      apiKey: null,
      error: "Missing .env.local file. Add GEMINI_API_KEY to .env.local.",
    };
  }

  const raw = fs.readFileSync(envLocalPath, "utf8");
  const parsed = dotenv.parse(raw);
  const apiKey = parsed.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey === "your-gemini-api-key-here") {
    return {
      apiKey: null,
      error: "GEMINI_API_KEY is not configured in .env.local.",
    };
  }

  return { apiKey };
}

/**
 * Reads ADMIN_EMAILS (comma-separated) strictly from `.env.local`.
 */
export function loadAdminEmails(): string[] {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envLocalPath)) {
    return [];
  }

  const raw = fs.readFileSync(envLocalPath, "utf8");
  const parsed = dotenv.parse(raw);
  const rawList = parsed.ADMIN_EMAILS?.trim();
  if (!rawList) return [];

  return rawList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Reads optional DEMO_TALENT_EMAIL strictly from `.env.local` for seeding a demo talent owner.
 */
export function loadDemoTalentEmail(): string | null {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envLocalPath)) {
    return null;
  }

  const raw = fs.readFileSync(envLocalPath, "utf8");
  const parsed = dotenv.parse(raw);
  const email = parsed.DEMO_TALENT_EMAIL?.trim().toLowerCase();
  return email || null;
}
