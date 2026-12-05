import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <p className="text-lg font-bold tracking-tight text-stone-900">
              Talent Makers
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
              An independent artist collective connecting Singapore&apos;s singers,
              photographers, and filmmakers directly with couples, brands, and
              event organisers.
            </p>
            <p className="mt-3 inline-block rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
              Demo notice: All artist profiles and SGD rates shown are sample
              profiles &amp; sample pricing.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/#directory" className="hover:text-stone-900">
                  Artist Directory
                </Link>
              </li>
              <li>
                <Link href="/#featured" className="hover:text-stone-900">
                  Featured Talents
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-stone-900">
                  All Packages
                </Link>
              </li>
              <li>
                <Link href="/concierge" className="hover:text-stone-900">
                  AI Event Concierge
                </Link>
              </li>
              <li>
                <Link href="/join" className="hover:text-stone-900">
                  Join as an Artist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/packages#wedding" className="hover:text-stone-900">
                  Wedding Bundles
                </Link>
              </li>
              <li>
                <Link href="/packages#singing" className="hover:text-stone-900">
                  Live Singing
                </Link>
              </li>
              <li>
                <Link
                  href="/packages#photography"
                  className="hover:text-stone-900"
                >
                  Photography &amp; Videography
                </Link>
              </li>
              <li>
                <Link href="/packages#editing" className="hover:text-stone-900">
                  Post-Production Editing
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-100 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Talent Makers Collective · Singapore</p>
          <p>Built with Next.js, Tailwind CSS &amp; Firestore</p>
        </div>
      </div>
    </footer>
  );
}
