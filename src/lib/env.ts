import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

export interface FirebaseEnvConfig {
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
  emulatorHost?: string;
  useAdc?: boolean;
}

function readEnvLocal(): Record<string, string> | null {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envLocalPath)) {
    return null;
  }
  const raw = fs.readFileSync(envLocalPath, "utf8");
  return dotenv.parse(raw);
}

function getVar(
  localVars: Record<string, string> | null,
  key: string
): string | undefined {
  if (localVars) {
    return localVars[key]?.trim() || undefined;
  }
  return process.env[key]?.trim() || undefined;
}

/**
 * Reads Firebase configuration from `.env.local` in local dev,
 * or falls back to Cloud Run runtime env vars + Application Default Credentials (ADC)
 * when `FIREBASE_PRIVATE_KEY` is not set.
 */
export function loadEnvLocalConfig(): {
  config: FirebaseEnvConfig | null;
  error?: string;
} {
  const localVars = readEnvLocal();
  const emulatorHost = getVar(localVars, "FIRESTORE_EMULATOR_HOST");

  // Support optional JSON service account string
  const saJson = getVar(localVars, "FIREBASE_SERVICE_ACCOUNT_KEY");
  if (saJson) {
    try {
      const sa = JSON.parse(saJson) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };
      if (!sa.project_id) {
        return {
          config: null,
          error: "FIREBASE_SERVICE_ACCOUNT_KEY is missing project_id.",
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
        error: "FIREBASE_SERVICE_ACCOUNT_KEY is not valid JSON.",
      };
    }
  }

  const projectId =
    getVar(localVars, "FIREBASE_PROJECT_ID") ||
    process.env.GOOGLE_CLOUD_PROJECT?.trim() ||
    process.env.GCLOUD_PROJECT?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();

  const clientEmail = getVar(localVars, "FIREBASE_CLIENT_EMAIL");
  const rawPrivateKey = getVar(localVars, "FIREBASE_PRIVATE_KEY");
  const privateKey = rawPrivateKey
    ? rawPrivateKey.replace(/\\n/g, "\n")
    : undefined;

  if (projectId === "your-firebase-project-id") {
    return {
      config: null,
      error:
        "FIREBASE_PROJECT_ID is still set to the placeholder value in .env.local.",
    };
  }

  // If explicit service account credentials are provided, use them (local dev)
  if (projectId && clientEmail && privateKey) {
    return {
      config: {
        projectId,
        clientEmail,
        privateKey,
        emulatorHost,
      },
    };
  }

  // Emulator mode
  if (emulatorHost && projectId) {
    return {
      config: {
        projectId,
        emulatorHost,
      },
    };
  }

  // Cloud Run / GCP Application Default Credentials when FIREBASE_PRIVATE_KEY is not set
  if (!privateKey) {
    return {
      config: {
        projectId,
        useAdc: true,
      },
    };
  }

  return {
    config: null,
    error:
      "Incomplete Firebase Admin configuration. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local (or omit FIREBASE_PRIVATE_KEY on Cloud Run to use ADC).",
  };
}

/**
 * Reads GEMINI_API_KEY from `.env.local` in local dev, or `process.env` on Cloud Run.
 */
export function loadGeminiApiKey(): { apiKey: string | null; error?: string } {
  const localVars = readEnvLocal();
  const apiKey = getVar(localVars, "GEMINI_API_KEY");

  if (!apiKey || apiKey === "your-gemini-api-key-here") {
    return {
      apiKey: null,
      error: "GEMINI_API_KEY is not configured.",
    };
  }

  return { apiKey };
}

/**
 * Reads ADMIN_EMAILS (comma-separated) from `.env.local` in local dev, or `process.env` on Cloud Run.
 */
export function loadAdminEmails(): string[] {
  const localVars = readEnvLocal();
  const rawList = getVar(localVars, "ADMIN_EMAILS");
  if (!rawList) return [];

  return rawList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Reads optional DEMO_TALENT_EMAIL from `.env.local` or `process.env`.
 */
export function loadDemoTalentEmail(): string | null {
  const localVars = readEnvLocal();
  const email = getVar(localVars, "DEMO_TALENT_EMAIL");
  return email ? email.toLowerCase() : null;
}

/**
 * Reads optional email dispatch settings (RESEND_API_KEY, EMAIL_FROM, COLLECTIVE_EMAIL)
 * from `.env.local` in local dev or `process.env` on Cloud Run.
 */
export function loadEmailDispatchConfig(): {
  resendApiKey?: string;
  emailFrom: string;
  collectiveEmail: string;
} {
  const localVars = readEnvLocal();
  return {
    resendApiKey: getVar(localVars, "RESEND_API_KEY"),
    emailFrom:
      getVar(localVars, "EMAIL_FROM") ||
      "Talent Makers <onboarding@resend.dev>",
    collectiveEmail:
      getVar(localVars, "COLLECTIVE_EMAIL") || "hello@sample.talentmakers.sg",
  };
}
