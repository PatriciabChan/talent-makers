import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TalentNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
        404 · Profile Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">
        We couldn&apos;t find that artist profile
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        The link may have changed, or the sample database hasn&apos;t been seeded
        yet.
      </p>
      <Link
        href="/#directory"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Artist Directory
      </Link>
    </div>
  );
}
