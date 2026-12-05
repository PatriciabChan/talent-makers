import { NextResponse } from "next/server";
import { verifyApiUser } from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";

interface ClientSelectionEnquiryBody {
  talentIds?: string[];
  packageId?: string;
  eventDate?: string;
  eventLocation?: string;
  clientPhone?: string;
  message?: string;
}

export async function POST(request: Request) {
  const { user, error, status } = await verifyApiUser(request, ["client"]);
  if (!user) {
    return NextResponse.json({ error }, { status: status || 401 });
  }

  const { collections, error: dbErr } = getTypedCollections();
  if (!collections) {
    return NextResponse.json(
      { error: dbErr || "Firestore is not connected." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as ClientSelectionEnquiryBody;
    const talentIds = Array.isArray(body.talentIds)
      ? Array.from(new Set(body.talentIds.map((id) => id.trim()).filter(Boolean)))
      : [];
    const packageId = body.packageId?.trim() || undefined;
    const eventDate = body.eventDate?.trim();
    const eventLocation = body.eventLocation?.trim() || undefined;
    const clientPhone = body.clientPhone?.trim() || undefined;
    const message = body.message?.trim();

    if (!eventDate || !message || (talentIds.length === 0 && !packageId)) {
      return NextResponse.json(
        {
          error:
            "Please select at least one talent or package, and provide your event date and message.",
        },
        { status: 400 }
      );
    }

    // Resolve talent names & package name from Firestore
    const talentNames: string[] = [];
    for (const id of talentIds) {
      const tDoc = await collections.talents.doc(id).get();
      if (tDoc.exists) {
        talentNames.push(tDoc.data()!.name);
      }
    }

    let packageName: string | undefined;
    if (packageId) {
      const pDoc = await collections.packages.doc(packageId).get();
      if (pDoc.exists) {
        packageName = pDoc.data()!.name;
      }
    }

    const nowIso = new Date().toISOString();

    // Upsert Client record
    const existingClientSnap = await collections.clients
      .where("email", "==", user.email.toLowerCase())
      .limit(1)
      .get();

    let clientId: string;
    if (!existingClientSnap.empty) {
      clientId = existingClientSnap.docs[0].id;
    } else {
      const newClientRef = collections.clients.doc();
      clientId = newClientRef.id;
      await newClientRef.set({
        id: clientId,
        name: user.displayName,
        email: user.email.toLowerCase(),
        ...(clientPhone ? { phone: clientPhone } : {}),
        createdAt: nowIso,
      });
    }

    const enquiryRef = collections.enquiries.doc();
    const enquiry = {
      id: enquiryRef.id,
      clientId,
      clientUid: user.uid,
      clientName: user.displayName,
      clientEmail: user.email.toLowerCase(),
      ...(clientPhone ? { clientPhone } : {}),
      eventDate,
      ...(eventLocation ? { eventLocation } : {}),
      talentIds,
      talentNames,
      ...(packageId ? { packageId } : {}),
      ...(packageName ? { packageName } : {}),
      message,
      status: "new" as const,
      createdAt: nowIso,
    };

    await enquiryRef.set(enquiry);

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to submit selection enquiry.",
      },
      { status: 500 }
    );
  }
}
