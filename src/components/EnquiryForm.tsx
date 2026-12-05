"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

interface EnquiryFormProps {
  talentSlug?: string;
  talentName?: string;
  unavailableDates?: string[];
  packageId?: string;
  packageName?: string;
  onSuccess?: () => void;
}

export function EnquiryForm({
  talentSlug,
  talentName,
  unavailableDates = [],
  packageId,
  packageName,
  onSuccess,
}: EnquiryFormProps) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState(
    packageName
      ? `Hi Talent Makers, I'd like to enquire about "${packageName}".`
      : talentName
        ? `Hi ${talentName}, I'd love to check your availability for our event.`
        : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    enquiryId: string;
    dateWarning?: string;
  } | null>(null);

  const isDateUnavailable =
    Boolean(eventDate) && unavailableDates.includes(eventDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          eventDate,
          eventLocation,
          talentSlug,
          packageId,
          message,
        }),
      });

      const data = (await res.json()) as {
        enquiryId?: string;
        dateWarning?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not submit enquiry.");
      } else {
        setSubmittedInfo({
          enquiryId: data.enquiryId || "saved",
          dateWarning: data.dateWarning,
        });
        onSuccess?.();
      }
    } catch {
      setError("Network error while submitting enquiry.");
    } finally {
      setLoading(false);
    }
  };

  if (submittedInfo) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-950">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="space-y-1.5">
            <p className="font-bold">Enquiry received!</p>
            <p className="text-xs leading-relaxed text-emerald-900">
              Saved to Firestore (Ref:{" "}
              <span className="font-mono">{submittedInfo.enquiryId}</span>). We
              will reply to <strong>{clientEmail}</strong>.
            </p>
            {submittedInfo.dateWarning && (
              <p className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs text-amber-900">
                {submittedInfo.dateWarning}
              </p>
            )}
            <button
              type="button"
              onClick={() => setSubmittedInfo(null)}
              className="mt-2 text-xs font-semibold text-emerald-800 underline"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Your Name *
        </label>
        <input
          type="text"
          required
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="e.g. Mei Lin Tan"
          className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
        />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Email *
          </label>
          <input
            type="email"
            required
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Phone (optional)
          </label>
          <input
            type="tel"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="+65 9xxx xxxx"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Event Date *
          </label>
          <input
            type="date"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Venue / Area
          </label>
          <input
            type="text"
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            placeholder="e.g. Chijmes / Sentosa"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {isDateUnavailable && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          Note: {talentName || "This artist"} has {eventDate} marked as booked.
          You can still submit to request similar collective artists.
        </p>
      )}

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Event Details *
        </label>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none sm:text-sm"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 sm:text-sm"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5 text-amber-300" />
            Send Enquiry
          </>
        )}
      </button>
    </form>
  );
}
