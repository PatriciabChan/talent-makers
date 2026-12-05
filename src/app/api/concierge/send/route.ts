import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { saveAndDispatchConciergeEnquiry } from "@/lib/concierge-dispatch";
import { fetchAllPackages, fetchAllTalents } from "@/lib/db";

interface SendConciergeEnquiryBody {
  clientName?: string;
  clientEmail?: string;
  eventDate?: string;
  eventDescription?: string;
  summary?: string;
  talentSlugs?: string[];
  packageIds?: string[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SendConciergeEnquiryBody;
    const sessionUser = await getCurrentUser();

    const clientName = body.clientName?.trim() || sessionUser?.displayName;
    const clientEmail = body.clientEmail?.trim() || sessionUser?.email;
    const eventDescription = body.eventDescription?.trim();

    if (!clientName || !clientEmail || !eventDescription) {
      return NextResponse.json(
        {
          error:
            "Please provide your name, email, and event description to send the enquiry.",
        },
        { status: 400 }
      );
    }

    const [talentsRes, packagesRes] = await Promise.all([
      fetchAllTalents(),
      fetchAllPackages(),
    ]);

    const talentSlugs = Array.isArray(body.talentSlugs) ? body.talentSlugs : [];
    const packageIds = Array.isArray(body.packageIds) ? body.packageIds : [];

    const matchedTalents = talentsRes.talents
      .filter((t) => talentSlugs.includes(t.slug))
      .map((talent) => ({ talent, reason: "Matched by AI Concierge" }));

    const matchedPackages = packagesRes.packages
      .filter((p) => packageIds.includes(p.id))
      .map((pkg) => ({ pkg, reason: "Matched by AI Concierge" }));

    const dispatchedEnquiry = await saveAndDispatchConciergeEnquiry({
      clientName,
      clientEmail,
      clientUid: sessionUser?.uid,
      eventDate: body.eventDate,
      eventDescription,
      summary: body.summary || "",
      matchedTalents,
      matchedPackages,
    });

    return NextResponse.json({ dispatchedEnquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to dispatch concierge enquiry.",
      },
      { status: 500 }
    );
  }
}
