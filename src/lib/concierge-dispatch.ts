import { getTypedCollections } from "./db";
import { dispatchEnquiryEmail } from "./email-dispatch";
import { loadEmailDispatchConfig } from "./env";
import type { ServicePackage, Talent } from "@/types/models";

interface SaveAndDispatchInput {
  clientName: string;
  clientEmail: string;
  clientUid?: string;
  eventDate?: string;
  eventDescription: string;
  summary: string;
  matchedTalents: Array<{ talent: Talent; reason: string }>;
  matchedPackages: Array<{ pkg: ServicePackage; reason: string }>;
}

export async function saveAndDispatchConciergeEnquiry(
  input: SaveAndDispatchInput
) {
  const { collections } = getTypedCollections();
  if (!collections) {
    throw new Error("Firestore is not connected.");
  }

  const normalizedEmail = input.clientEmail.trim().toLowerCase();
  const cleanName = input.clientName.trim();
  const eventDate = input.eventDate?.trim() || "Flexible";

  const { collectiveEmail } = loadEmailDispatchConfig();

  // Route to each matched talent's ownerEmail (e.g. singer's email),
  // AND to Talent Makers (collectiveEmail) whenever a package is matched (or if no talent matched).
  const recipientSet = new Set<string>();
  for (const m of input.matchedTalents) {
    if (m.talent.ownerEmail) {
      recipientSet.add(m.talent.ownerEmail.trim().toLowerCase());
    }
  }
  if (input.matchedPackages.length > 0 || recipientSet.size === 0) {
    recipientSet.add(collectiveEmail.trim().toLowerCase());
  }
  const recipientEmails = Array.from(recipientSet);

  const talentIds = input.matchedTalents.map((m) => m.talent.id);
  const talentNames = input.matchedTalents.map((m) => m.talent.name);
  const primaryPackage = input.matchedPackages[0]?.pkg;
  const packageNames = input.matchedPackages.map((m) => m.pkg.name);

  const dispatchResult = await dispatchEnquiryEmail({
    to: recipientEmails,
    clientName: cleanName,
    clientEmail: normalizedEmail,
    eventDate,
    eventDescription: input.eventDescription,
    summary: input.summary,
    talentNames,
    packageNames,
  });

  const nowIso = new Date().toISOString();

  // Upsert Client
  const existingClient = await collections.clients
    .where("email", "==", normalizedEmail)
    .limit(1)
    .get();

  let clientId: string;
  if (!existingClient.empty) {
    clientId = existingClient.docs[0].id;
  } else {
    const newClientRef = collections.clients.doc();
    clientId = newClientRef.id;
    await newClientRef.set({
      id: clientId,
      name: cleanName,
      email: normalizedEmail,
      createdAt: nowIso,
    });
  }

  // Save Enquiry in Firestore
  const enquiryRef = collections.enquiries.doc();
  await enquiryRef.set({
    id: enquiryRef.id,
    clientId,
    ...(input.clientUid ? { clientUid: input.clientUid } : {}),
    clientName: cleanName,
    clientEmail: normalizedEmail,
    eventDate,
    talentIds,
    talentNames,
    ...(primaryPackage
      ? { packageId: primaryPackage.id, packageName: primaryPackage.name }
      : {}),
    message: `[AI Concierge] ${input.eventDescription}`,
    recipientEmails,
    dispatchStatus: dispatchResult.status,
    status: "new",
    createdAt: nowIso,
  });

  return {
    enquiryId: enquiryRef.id,
    recipients: recipientEmails,
    status: dispatchResult.status,
    providerNote: dispatchResult.providerNote,
  };
}
