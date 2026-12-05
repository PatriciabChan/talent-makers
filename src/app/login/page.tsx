import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-server";
import {
  EmailPasswordSignInForm,
  GoogleSignInButton,
  SignOutButton,
} from "@/components/AuthButton";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();

  const roleHome =
    user?.role === "talent"
      ? { href: "/talent/dashboard", label: "Open Talent Dashboard" }
      : user?.role === "admin"
        ? { href: "/admin", label: "Open Admin Console" }
        : { href: "/client", label: "Open Client Workspace" };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Talent Makers Account
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
          {user ? "Signed in" : "Sign in or Register"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          Your role (<span className="font-semibold">talent</span>,{" "}
          <span className="font-semibold">client</span>, or{" "}
          <span className="font-semibold">admin</span>) is verified on the
          server using Firebase Admin and stored in Firestore{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 text-xs dark:bg-stone-800">
            users/{"{uid}"}
          </code>
          .
        </p>

        {user ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                Role: {user.role}
              </div>
              <p className="mt-1 font-bold text-stone-900">
                {user.displayName}
              </p>
              <p className="text-xs text-stone-500">{user.email}</p>
            </div>

            <Link
              href={roleHome.href}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              {roleHome.label}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex justify-center pt-1">
              <SignOutButton />
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <GoogleSignInButton />

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-stone-200" />
              <span className="mx-3 shrink text-xs font-medium uppercase tracking-wider text-stone-400">
                or
              </span>
              <div className="flex-grow border-t border-stone-200" />
            </div>

            <EmailPasswordSignInForm />
          </div>
        )}
      </div>
    </div>
  );
}
