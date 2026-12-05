import { NextResponse } from "next/server";
import { verifyApiUser } from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";
import type { ProposalStatus } from "@/types/models";

interface CreateProposalBody {
  enquiryId?: string;
  clientEmail?: string;
  clientName?: string;
  title?: string;
  talentIds?: string[];
  talentNames?: string[];
  packageId?: string;
  packageName?: string;
  totalPriceSGD?: number;
  notes?: string;
  status?: ProposalStatus;
}

export async function POST(request: Request) {
  const { user, error, status } = await verifyApiUser(request, ["admin"]);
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
    const body = (await request.json()) as CreateProposalBody;
    const clientEmail = body.clientEmail?.trim().toLowerCase();
    const title = body.title?.trim();
    const totalPriceSGD = Number(body.totalPriceSGD);

    if (!clientEmail || !title || Number.isNaN(totalPriceSGD) || totalPriceSGD <= 0) {
      return NextResponse.json(
        {
          error:
            "Please provide clientEmail, title, and a valid totalPriceSGD.",
        },
        { status: 400 }
      );
    }

    const propRef = collections.proposals.doc();
    const proposal = {
      id: propRef.id,
      ...(body.enquiryId ? { enquiryId: body.enquiryId } : {}),
      clientEmail,
      ...(body.clientName ? { clientName: body.clientName } : {}),
      title,
      talentIds: Array.isArray(body.talentIds) ? body.talentIds : [],
      talentNames: Array.isArray(body.talentNames) ? body.talentNames : [],
      ...(body.packageId ? { packageId: body.packageId } : {}),
      ...(body.packageName ? { packageName: body.packageName } : {}),
      totalPriceSGD,
      notes: body.notes?.trim() || "Prepared by Talent Makers Admin.",
      status: (body.status || "approved") as ProposalStatus,
      createdAt: new Date().toISOString(),
    };

    await propRef.set(proposal);

    if (body.enquiryId) {
      await collections.enquiries.doc(body.enquiryId).update({
        status: "quoted",
      });
    }

    return NextResponse.json({ proposal }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create proposal.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const { user, error, status } = await verifyApiUser(request, ["admin"]);
  if (!user) {
    return NextResponse.json({ error }, { status: status || 401 });
  }

  const { collections } = getTypedCollections();
  if (!collections) {
    return NextResponse.json(
      { error: "Firestore is not connected." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as {
      proposalId?: string;
      status?: ProposalStatus;
    };
    if (!body.proposalId || !body.status) {
      return NextResponse.json(
        { error: "proposalId and status are required." },
        { status: 400 }
      );
    }

    await collections.proposals.doc(body.proposalId).update({
      status: body.status,
    });

    return NextResponse.json({ updated: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update proposal.",
      },
      { status: 500 }
    );
  }
}
