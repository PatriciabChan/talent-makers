import { AlertCircle, Terminal } from "lucide-react";

interface DbStatusBannerProps {
  dbReady: boolean;
  isEmpty?: boolean;
  error?: string;
}

export function DbStatusBanner({
  dbReady,
  isEmpty,
  error,
}: DbStatusBannerProps) {
  if (dbReady && !isEmpty) {
    return null;
  }

  return (
    <div className="mx-auto my-6 max-w-6xl px-4 sm:px-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-5 text-stone-800 shadow-sm">
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-stone-900">
              {!dbReady
                ? "Firestore Connection Required (.env.local)"
                : "Firestore Connected — Ready to Seed Sample Data"}
            </p>
            {error && (
              <p className="text-stone-700">{error}</p>
            )}
            {isEmpty && dbReady && (
              <p className="text-stone-700">
                Your Firestore database is connected, but no documents were found
                yet. Run the seed script to populate 43 sample talents and 10
                sample packages:
              </p>
            )}
            <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-3 py-1.5 font-mono text-xs text-amber-200">
              <Terminal className="h-3.5 w-3.5" />
              <span>npm run seed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
