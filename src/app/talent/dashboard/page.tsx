import { requireRole } from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { SignOutButton } from "@/components/AuthButton";
import { CreateTalentProfileForm } from "@/components/CreateTalentProfileForm";
import { TalentDashboardForm } from "@/components/TalentDashboardForm";

export const dynamic = "force-dynamic";

export default async function TalentDashboardPage() {
  const user = await requireRole(["talent"]);
  const { collections } = getTypedCollections();

  let ownedTalent = null;
  if (collections) {
    const snap = await collections.talents.get();
    ownedTalent =
      snap.docs
        .map((d) => d.data())
        .find(
          (t) =>
            t.ownerUid === user.uid ||
            t.ownerEmail?.trim().toLowerCase() === user.email.toLowerCase()
        ) ?? null;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {ownedTalent && (
            <Avatar
              name={ownedTalent.name}
              photoUrl={ownedTalent.photoUrl}
              sizeClass="h-14 w-14 text-sm"
            />
          )}
          <div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              Talent Dashboard
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {ownedTalent ? ownedTalent.name : user.displayName}
            </h1>
          </div>
        </div>
        <SignOutButton />
      </div>

      {ownedTalent ? (
        <TalentDashboardForm talent={ownedTalent} />
      ) : (
        <CreateTalentProfileForm
          defaultName={user.displayName}
          userEmail={user.email}
        />
      )}
    </div>
  );
}
