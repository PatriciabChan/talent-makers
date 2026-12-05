import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { loadEnvLocalConfig } from "./env";

const APP_NAME = "talent-makers-admin";

let cachedApp: App | null = null;
let cachedFirestore: Firestore | null = null;
let cachedAuth: Auth | null = null;

function getOrInitAdminApp(): { app: App | null; error?: string } {
  if (cachedApp) {
    return { app: cachedApp };
  }

  const { config, error } = loadEnvLocalConfig();
  if (!config) {
    return { app: null, error };
  }

  if (config.emulatorHost) {
    process.env.FIRESTORE_EMULATOR_HOST = config.emulatorHost;
  }

  const existingApp = getApps().find((a) => a.name === APP_NAME);
  let app: App;

  if (existingApp) {
    app = existingApp;
  } else if (config.clientEmail && config.privateKey && config.projectId) {
    // Local dev / explicit service account env vars
    app = initializeApp(
      {
        projectId: config.projectId,
        credential: cert({
          projectId: config.projectId,
          clientEmail: config.clientEmail,
          privateKey: config.privateKey,
        }),
      },
      APP_NAME
    );
  } else if (config.emulatorHost && config.projectId) {
    app = initializeApp(
      {
        projectId: config.projectId,
      },
      APP_NAME
    );
  } else {
    // Cloud Run / GCP Application Default Credentials (ADC)
    app = initializeApp(
      {
        credential: applicationDefault(),
        ...(config.projectId ? { projectId: config.projectId } : {}),
      },
      APP_NAME
    );
  }

  cachedApp = app;
  return { app };
}

/**
 * Returns the initialized server-side Firestore instance.
 */
export function getAdminFirestore(): {
  db: Firestore | null;
  error?: string;
} {
  if (cachedFirestore) {
    return { db: cachedFirestore };
  }

  const { app, error } = getOrInitAdminApp();
  if (!app) {
    return { db: null, error };
  }

  cachedFirestore = getFirestore(app);
  return { db: cachedFirestore };
}

/**
 * Returns the initialized server-side Firebase Admin Auth instance.
 */
export function getAdminAuth(): {
  auth: Auth | null;
  error?: string;
} {
  if (cachedAuth) {
    return { auth: cachedAuth };
  }

  const { app, error } = getOrInitAdminApp();
  if (!app) {
    return { auth: null, error };
  }

  cachedAuth = getAuth(app);
  return { auth: cachedAuth };
}
