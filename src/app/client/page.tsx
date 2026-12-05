import { requireRole } from "@/lib/auth-server";
import {
  fetchAllPackages,
  fetchAllTalents,
  getTypedCollections,
} from "@/lib/db";
import { SignOutButton } from "@/components/AuthButton";
import { ClientWorkspace } from "@/components/ClientWorkspace";
import type { Enquiry, Proposal } from "@/types/models";

export const dynamic = "force-dynamic";

export default async function ClientPage() {
  const user = await requireRole(["client"]);

  const [talentsRes, packagesRes] = await Promise.all([
    fetchAllTalents(),
    fetchAllPackages(),
  ]);

  const { collections } = getTypedCollections();
  let clientEnquiries: Enquiry[] = [];
  let approvedProposals: Proposal[] = [];

  if (collections) {
    const [enqSnap, propSnap] = await Promise.all([
      collections.enquiries
        .where("clientEmail", "==", user.email.toLowerCase())
        .get(),
      collections.proposals
        .where("clientEmail", "==", user.email.toLowerCase())
        .get(),
    ]);

    clientEnquiries = enqSnap.docs
      .map((d) => d.data())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    approvedProposals = propSnap.docs
      .map((d) => d.data())
      .filter((p) => p.status === "approved")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-900">
            Client Workspace
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            Welcome, {user.displayName}
          </h1>
          <p className="text-xs text-stone-500">{user.email}</p>
        </div>

        <SignOutButton />
      </div>

      <ClientWorkspace
        talents={talentsRes.talents}
        packages={packagesRes.packages}
        initialEnquiries={clientEnquiries}
        approvedProposals={approvedProposals}
      />
    </div>
  );
}
