import { getAdminFirestore } from "../src/lib/firebase-admin";
import { COLLECTIONS } from "../src/lib/db";
import { SAMPLE_PACKAGES, SAMPLE_TALENTS } from "../src/lib/sample-seed-data";

async function seed() {
  console.log("=== Talent Makers — Firestore Seed Script ===");
  console.log("Reading Firebase configuration strictly from .env.local...\n");

  // Sanity-check dataset counts before touching Firestore
  const singers = SAMPLE_TALENTS.filter((t) => t.role === "singer");
  const photographers = SAMPLE_TALENTS.filter((t) => t.role === "photographer");
  const videographers = SAMPLE_TALENTS.filter((t) => t.role === "videographer");
  const weddingPackages = SAMPLE_PACKAGES.filter(
    (p) => p.category === "wedding"
  );

  if (
    SAMPLE_TALENTS.length !== 43 ||
    singers.length !== 35 ||
    photographers.length !== 5 ||
    videographers.length !== 3
  ) {
    throw new Error(
      `Seed dataset mismatch: expected 43 talents (35 singers, 5 photographers, 3 videographers), got ${SAMPLE_TALENTS.length} (${singers.length}/${photographers.length}/${videographers.length}).`
    );
  }

  const { db, error } = getAdminFirestore();
  if (!db) {
    console.error(`[ERROR] Cannot initialize Firebase Admin:\n  ${error}\n`);
    console.error(
      "Setup instructions:\n  1. Copy .env.local.example to .env.local\n  2. Fill in FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY\n  3. Re-run: npm run seed"
    );
    process.exit(1);
  }

  // 1. Seed 43 Sample Talents
  console.log(
    `Seeding ${SAMPLE_TALENTS.length} sample talents (${singers.length} singers, ${photographers.length} photographers, ${videographers.length} videographers)...`
  );
  const talentBatch = db.batch();
  for (const talent of SAMPLE_TALENTS) {
    const { id, ...data } = talent;
    const ref = db.collection(COLLECTIONS.talents).doc(id);
    talentBatch.set(ref, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }
  await talentBatch.commit();
  console.log(`  ✓ Committed ${SAMPLE_TALENTS.length} documents to '${COLLECTIONS.talents}'.`);

  // 2. Seed 10 Sample Packages across all 5 categories
  console.log(
    `Seeding ${SAMPLE_PACKAGES.length} sample packages (${weddingPackages.length} wedding bundles, across wedding/singing/photography/videography/editing)...`
  );
  const packageBatch = db.batch();
  for (const pkg of SAMPLE_PACKAGES) {
    const { id, ...data } = pkg;
    const ref = db.collection(COLLECTIONS.packages).doc(id);
    packageBatch.set(ref, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }
  await packageBatch.commit();
  console.log(`  ✓ Committed ${SAMPLE_PACKAGES.length} documents to '${COLLECTIONS.packages}'.`);

  // 3. Initialize empty collections: clients, enquiries, bookings
  // Touch and immediately remove a temporary sentinel doc if empty so write access is verified while leaving 0 documents.
  const emptyCollections = [
    COLLECTIONS.clients,
    COLLECTIONS.enquiries,
    COLLECTIONS.bookings,
  ] as const;

  for (const colName of emptyCollections) {
    const existing = await db.collection(colName).limit(1).get();
    if (existing.empty) {
      const sentinelRef = db.collection(colName).doc("_init_sentinel");
      await sentinelRef.set({ initializedAt: new Date().toISOString() });
      await sentinelRef.delete();
    }
    console.log(`  ✓ Verified empty collection '${colName}'.`);
  }

  console.log("\nSeed complete! All sample profiles and sample pricing are live in Firestore.");
}

seed().catch((err) => {
  console.error("\n[SEED FAILED]", err);
  process.exit(1);
});
