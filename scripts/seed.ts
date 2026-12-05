import { getAdminFirestore } from "../src/lib/firebase-admin";
import { COLLECTIONS } from "../src/lib/db";
import { loadDemoTalentEmail } from "../src/lib/env";
import { SAMPLE_PACKAGES, SAMPLE_TALENTS } from "../src/lib/sample-seed-data";
import type { PortfolioItem, Talent } from "../src/types/models";

function buildSamplePortfolio(talent: Talent, index: number): PortfolioItem[] {
  const count = 3 + (index % 4); // 3 to 6 items per talent
  const items: PortfolioItem[] = [];
  for (let n = 1; n <= count; n++) {
    const genre = talent.genres[(n - 1) % talent.genres.length] || talent.role;
    items.push({
      type: "image",
      url: `https://picsum.photos/seed/${talent.slug}-${n}/800/600`,
      title: `Sample portfolio #${n} — ${genre}`,
      caption: `Sample portfolio placeholder for ${talent.name} (${talent.role})`,
    });
  }
  return items;
}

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

  // 1. Seed 43 Sample Talents (preserving any custom non-sample ownerEmail on re-seed)
  const demoTalentEmail = loadDemoTalentEmail();
  console.log(
    `Seeding ${SAMPLE_TALENTS.length} sample talents (${singers.length} singers, ${photographers.length} photographers, ${videographers.length} videographers) with 3–6 sample portfolio items each...`
  );
  if (demoTalentEmail) {
    console.log(
      `  → Assigning DEMO_TALENT_EMAIL (${demoTalentEmail}) as ownerEmail of 'nadia-rahman'.`
    );
  }

  const existingTalentsSnap = await db.collection(COLLECTIONS.talents).get();
  const existingOwners = new Map<string, string>();
  for (const doc of existingTalentsSnap.docs) {
    const email = doc.get("ownerEmail");
    if (typeof email === "string" && !email.endsWith("@sample.talentmakers.sg")) {
      existingOwners.set(doc.id, email);
    }
  }

  const talentBatch = db.batch();
  for (let i = 0; i < SAMPLE_TALENTS.length; i++) {
    const talent = SAMPLE_TALENTS[i];
    const { id, ...data } = talent;
    const ownerEmail =
      i === 0 && demoTalentEmail
        ? demoTalentEmail
        : existingOwners.get(id) ?? data.ownerEmail;
    const portfolio = buildSamplePortfolio(talent, i);

    // Ensure singers have a sample Linktree link, and photo/video artists have a sample IG link
    const links = [...data.portfolioLinks];
    if (
      talent.role === "singer" &&
      !links.some((l) => l.toLowerCase().includes("linktr.ee"))
    ) {
      links.unshift(`https://linktr.ee/sample-${talent.slug}`);
    }
    if (
      (talent.role === "photographer" || talent.role === "videographer") &&
      !links.some((l) => l.toLowerCase().includes("instagram.com"))
    ) {
      links.unshift(
        `https://instagram.com/sample_${talent.slug.replace(/-/g, "_")}`
      );
    }

    const ref = db.collection(COLLECTIONS.talents).doc(id);
    talentBatch.set(
      ref,
      {
        ...data,
        ownerEmail,
        portfolioLinks: links,
        portfolio,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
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
