"use client";

import { useState } from "react";
import { CheckCircle2, FileText, Loader2, PlusCircle } from "lucide-react";
import type { Enquiry, Proposal, ProposalStatus } from "@/types/models";

interface AdminConsoleProps {
  initialEnquiries: Enquiry[];
  initialProposals: Proposal[];
}

export function AdminConsole({
  initialEnquiries,
  initialProposals,
}: AdminConsoleProps) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreateApprovedProposal = async (enq: Enquiry) => {
    setError(null);
    setBusyId(enq.id);
    try {
      const res = await fetch("/api/admin/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: enq.id,
          clientEmail: enq.clientEmail,
          clientName: enq.clientName,
          title: `Proposal for ${enq.clientName} (${enq.eventDate})`,
          talentIds: enq.talentIds || [],
          talentNames: enq.talentNames || [],
          packageId: enq.packageId,
          packageName: enq.packageName,
          totalPriceSGD: 1680,
          notes: `Approved proposal for event on ${enq.eventDate}${
            enq.eventLocation ? ` at ${enq.eventLocation}` : ""
          }.`,
          status: "approved",
        }),
      });
      const data = (await res.json()) as {
        proposal?: Proposal;
        error?: string;
      };
      if (!res.ok || !data.proposal) {
        setError(data.error || "Failed to create proposal.");
      } else {
        setProposals((prev) => [data.proposal!, ...prev]);
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === enq.id ? { ...item, status: "quoted" } : item
          )
        );
      }
    } catch {
      setError("Network error creating proposal.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (
    proposalId: string,
    status: ProposalStatus
  ) => {
    setError(null);
    setBusyId(proposalId);
    try {
      const res = await fetch("/api/admin/proposals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId, status }),
      });
      if (res.ok) {
        setProposals((prev) =>
          prev.map((p) => (p.id === proposalId ? { ...p, status } : p))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-12">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Enquiries Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-900">
            All Enquiries ({enquiries.length})
          </h2>
        </div>

        {enquiries.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-900">
                      {enq.status}
                    </span>
                    <span className="font-mono text-xs text-stone-500">
                      {enq.eventDate}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-stone-900">
                    {enq.clientName}
                  </h3>
                  <p className="text-xs text-stone-500">{enq.clientEmail}</p>

                  {enq.talentNames && enq.talentNames.length > 0 && (
                    <p className="mt-2 text-xs font-semibold text-stone-800">
                      Talents: {enq.talentNames.join(", ")}
                    </p>
                  )}
                  {enq.talentSlug && !enq.talentNames?.length && (
                    <p className="mt-2 text-xs font-semibold text-stone-800">
                      Talent: {enq.talentSlug}
                    </p>
                  )}
                  {enq.packageName && (
                    <p className="mt-0.5 text-xs font-semibold text-amber-800">
                      Package: {enq.packageName}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-stone-600">{enq.message}</p>
                </div>

                <div className="mt-4 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    disabled={busyId === enq.id}
                    onClick={() => handleCreateApprovedProposal(enq)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
                  >
                    {busyId === enq.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <PlusCircle className="h-3.5 w-3.5 text-amber-300" />
                    )}
                    Create &amp; Approve Proposal
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            No enquiries in Firestore yet.
          </div>
        )}
      </section>

      {/* Proposals Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-stone-700" />
          <h2 className="text-xl font-bold text-stone-900">
            All Proposals ({proposals.length})
          </h2>
        </div>

        {proposals.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {proposals.map((prop) => (
              <div
                key={prop.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                      prop.status === "approved"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {prop.status}
                  </span>
                  <span className="text-sm font-extrabold text-stone-900">
                    S${prop.totalPriceSGD.toLocaleString()} SGD
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-stone-900">
                  {prop.title}
                </h3>
                <p className="text-xs text-stone-500">{prop.clientEmail}</p>
                <p className="mt-2 text-sm text-stone-600">{prop.notes}</p>

                {prop.status !== "approved" && (
                  <button
                    type="button"
                    disabled={busyId === prop.id}
                    onClick={() => handleStatusChange(prop.id, "approved")}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Proposal
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            No proposals created yet. Use &ldquo;Create &amp; Approve
            Proposal&rdquo; on any enquiry above.
          </div>
        )}
      </section>
    </div>
  );
}
