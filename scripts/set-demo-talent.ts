import { getAdminAuth, getAdminFirestore } from "../src/lib/firebase-admin";
import { COLLECTIONS } from "../src/lib/db";
import { loadDemoTalentEmail } from "../src/lib/env";

const DEFAULT_DEMO_EMAIL = "artist.demo@sample.talentmakers.sg";
const DEFAULT_DEMO_PASSWORD = "TalentDemo2026!";

async function setDemoTalentOwner() {
  const cliEmail = process.argv[2]?.trim().toLowerCase();
  const cliPassword = process.argv[3]?.trim();
  const envEmail = loadDemoTalentEmail();

  const email = cliEmail || envEmail || DEFAULT_DEMO_EMAIL;
  const password = cliPassword || DEFAULT_DEMO_PASSWORD;

  const { db, error: dbErr } = getAdminFirestore();
  const { auth, error: authErr } = getAdminAuth();
  if (!db || !auth) {
    console.error("Firebase Admin error:", dbErr || authErr);
    process.exit(1);
  }

  // 1. Update nadia-rahman's ownerEmail in Firestore
  const talentId = "nadia-rahman";
  const ref = db.collection(COLLECTIONS.talents).doc(talentId);
  const doc = await ref.get();

  if (!doc.exists) {
    console.error(
      `Talent '${talentId}' not found. Run 'npm run seed' first.`
    );
    process.exit(1);
  }

  await ref.update({
    ownerEmail: email,
    updatedAt: new Date().toISOString(),
  });

  // 2. Create or update the Firebase Auth Email/Password user
  try {
    const existing = await auth.getUserByEmail(email);
    await auth.updateUser(existing.uid, {
      password,
      emailVerified: true,
      displayName: "Nadia Rahman (Demo Talent)",
    });
    console.log(`✓ Updated existing Firebase Auth user '${email}'.`);
  } catch {
    await auth.createUser({
      email,
      password,
      emailVerified: true,
      displayName: "Nadia Rahman (Demo Talent)",
    });
    console.log(`✓ Created Firebase Auth user '${email}'.`);
  }

  console.log(`\n✓ Linked '${talentId}' ownerEmail to '${email}'.`);
  console.log(`Demo Artist Login Credentials:`);
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log(`\nSign in at http://localhost:3000/login to access /talent/dashboard.`);
}

setDemoTalentOwner().catch((err) => {
  console.error("Failed to set up demo talent:", err);
  process.exit(1);
});
