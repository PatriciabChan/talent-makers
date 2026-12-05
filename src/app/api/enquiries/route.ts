import { NextResponse } from "next/server";
import { fetchTalentBySlug, getTypedCollections } from "@/lib/db";

interface EnquiryRequestBody {
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  eventDate?: string;
  eventLocation?: string;
  talentSlug?: string;
  packageId?: string;
  message?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EnquiryRequestBody;
    const clientName = body.clientName?.trim();
    const clientEmail = body.clientEmail?.trim().toLowerCase();
    const clientPhone = body.clientPhone?.trim() || undefined;
    const eventDate = body.eventDate?.trim();
    const eventLocation = body.eventLocation?.trim() || undefined;
    const talentSlug = body.talentSlug?.trim() || undefined;
    const packageId = body.packageId?.trim() || undefined;
    const message = body.message?.trim();

    if (!clientName || !clientEmail || !eventDate || !message) {
      return NextResponse.json(
        {
          error:
            "Please provide your name, email, event date, and a short message.",
        },
        { status: 400 }
      );
    }

    const { collections, error } = getTypedCollections();
    if (!collections) {
      return NextResponse.json(
        { error: error || "Firestore is not connected." },
        { status: 500 }
      );
    }

    // Check artist availability if enquiring for a specific talent
    let dateWarning: string | undefined;
    if (talentSlug) {
      const { talent } = await fetchTalentBySlug(talentSlug);
      if (talent && talent.unavailableDates.includes(eventDate)) {
        dateWarning = `${talent.name} has ${eventDate} marked as booked, so we have logged your enquiry and can suggest backup collective artists.`;
      }
    }

    const nowIso = new Date().toISOString();

    // Upsert Client by email
    const existingClientSnap = await collections.clients
      .where("email", "==", clientEmail)
      .limit(1)
      .get();

    let clientId: string;
    if (!existingClientSnap.empty) {
      const existingDoc = existingClientSnap.docs[0];
      clientId = existingDoc.id;
      await existingDoc.ref.update({
        name: clientName,
        ...(clientPhone ? { phone: clientPhone } : {}),
      });
    } else {
      const newClientRef = collections.clients.doc();
      clientId = newClientRef.id;
      await newClientRef.set({
        id: clientId,
        name: clientName,
        email: clientEmail,
        ...(clientPhone ? { phone: clientPhone } : {}),
        createdAt: nowIso,
      });
    }

    // Create Enquiry document
    const enquiryRef = collections.enquiries.doc();
    const enquiryId = enquiryRef.id;

    await enquiryRef.set({
      id: enquiryId,
      clientId,
      clientName,
      clientEmail,
      ...(clientPhone ? { clientPhone } : {}),
      eventDate,
      ...(eventLocation ? { eventLocation } : {}),
      ...(talentSlug ? { talentSlug } : {}),
      ...(packageId ? { packageId } : {}),
      message,
      status: "new",
      createdAt: nowIso,
    });

    return NextResponse.json(
      {
        enquiryId,
        clientId,
        dateWarning,
        message: "Enquiry saved to Talent Makers.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to submit enquiry.",
      },
      { status: 500 }
    );
  }
}
