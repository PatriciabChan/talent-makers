import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { loadEnvLocalConfig } from "./env";

const APP_NAME = "talent-makers-admin";

let cachedFirestore: Firestore | null = null;

/**
 * Returns the initialized server-side Firestore instance configured strictly from `.env.local`.
 */
export function getAdminFirestore(): {
  db: Firestore | null;
  error?: string;
} {
  if (cachedFirestore) {
    return { db: cachedFirestore };
  }

  const { config, error } = loadEnvLocalConfig();
  if (!config) {
    return { db: null, error };
  }

  if (config.emulatorHost) {
    process.env.FIRESTORE_EMULATOR_HOST = config.emulatorHost;
  }

  const existingApp = getApps().find((app) => app.name === APP_NAME);
  let app: App;

  if (existingApp) {
    app = existingApp;
  } else if (config.emulatorHost && (!config.clientEmail || !config.privateKey)) {
    app = initializeApp(
      {
        projectId: config.projectId,
      },
      APP_NAME
    );
  } else {
    app = initializeApp(
      {
        projectId: config.projectId,
        credential: cert({
          projectId: config.projectId,
          clientEmail: config.clientEmail!,
          privateKey: config.privateKey!,
        }),
      },
      APP_NAME
    );
  }

  cachedFirestore = getFirestore(app);
  return { db: cachedFirestore };
}
