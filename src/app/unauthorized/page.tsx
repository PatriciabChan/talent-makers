import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-server";
import { SignOutButton } from "@/components/AuthButton";

export const dynamic = "force-dynamic";

export default async function UnauthorizedPage() {
  const user = await getCurrentUser();

  const homeHref =
    user?.role === "talent"
      ? "/talent/dashboard"
      : user?.role === "admin"
        ? "/admin"
        : user?.role === "client"
          ? "/client"
          : "/login";

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-stone-900">
        Access Restricted
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        {user ? (
          <>
            You are signed in as <strong>{user.email}</strong> with role{" "}
            <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono text-xs font-semibold text-stone-900">
              {user.role}
            </span>
            , which does not have permission to view this page.
          </>
        ) : (
          "Please sign in to access this workspace."
        )}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={homeHref}
          className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Go to My Workspace
        </Link>
        {user && <SignOutButton />}
      </div>
    </div>
  );
}
