import { requireRole } from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";
import { SignOutButton } from "@/components/AuthButton";
import { AdminConsole } from "@/components/AdminConsole";
import type { Enquiry, Proposal } from "@/types/models";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireRole(["admin"]);
  const { collections } = getTypedCollections();

  let enquiries: Enquiry[] = [];
  let proposals: Proposal[] = [];

  if (collections) {
    const [enqSnap, propSnap] = await Promise.all([
      collections.enquiries.get(),
      collections.proposals.get(),
    ]);

    enquiries = enqSnap.docs
      .map((d) => d.data())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    proposals = propSnap.docs
      .map((d) => d.data())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            Admin Console
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            Enquiries &amp; Proposals
          </h1>
          <p className="text-xs text-stone-500">Signed in as {user.email}</p>
        </div>

        <SignOutButton />
      </div>

      <AdminConsole
        initialEnquiries={enquiries}
        initialProposals={proposals}
      />
    </div>
  );
}
