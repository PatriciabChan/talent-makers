"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import type { ServicePackage, Talent } from "@/types/models";
import { Avatar } from "@/components/Avatar";

interface ConciergeResult {
  summary: string;
  matchedTalents: Array<{ talent: Talent; reason: string }>;
  matchedPackages: Array<{ pkg: ServicePackage; reason: string }>;
  suggestedPlan: string[];
  checkedDate: string | null;
  availablePoolCount: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const LANGUAGE_OPTIONS = [
  "English",
  "Mandarin",
  "Malay",
  "Tamil",
  "Cantonese",
  "Hokkien",
];

const QUICK_PROMPTS = [
  "Intimate Malay-English garden solemnisation in Singapore for 80 guests, need an acoustic singer and documentary photographer under S$2,000.",
  "Mandarin & English hotel wedding banquet for 200 guests—looking for a bilingual singing duo plus 4K cinema videography.",
  "Indie music artist EPK photoshoot and multi-cam live session video in a shophouse studio.",
];

export default function ConciergePage() {
  const [eventDescription, setEventDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [budgetSGD, setBudgetSGD] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConciergeResult | null>(null);

  // Voice input (Speech-to-Text) & output (Text-to-Speech)
  const [speechSupported, setSpeechSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (win.SpeechRecognition || win.webkitSpeechRecognition) {
      setSpeechSupported(true);
    }

    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-SG";
    recognition.interimResults = true;
    recognition.continuous = false;

    const baseText = eventDescription.trim();

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const combined = baseText
        ? `${baseText} ${transcript.trim()}`
        : transcript.trim();
      setEventDescription(combined);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const toggleSpeakSummary = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !result) {
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = [
      result.summary,
      result.matchedTalents.length > 0
        ? `Recommended artists: ${result.matchedTalents
            .map((m) => `${m.talent.name}, ${m.talent.role}`)
            .join("; ")}.`
        : "",
      result.matchedPackages.length > 0
        ? `Recommended packages: ${result.matchedPackages
            .map((m) => `${m.pkg.name} at ${m.pkg.priceSGD} Singapore dollars`)
            .join("; ")}.`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "en-SG";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventDescription,
          eventDate: eventDate || undefined,
          budgetSGD: budgetSGD ? Number(budgetSGD) : undefined,
          languages,
        }),
      });

      const data = (await res.json()) as ConciergeResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to generate recommendations.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while contacting the AI Concierge.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      {/* Header */}
      <div className="mt-4 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-200">
          <Wand2 className="h-3.5 w-3.5" />
          Voice-Enabled Gemini Concierge + Live Firestore Availability
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
          AI Event &amp; Talent Concierge
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
          Type or speak your celebration, brand launch, or shoot in Singapore.
          We check real-time availability in Firestore and recommend matching
          sample artists and sample-priced packages.
        </p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="event-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
            >
              Describe Your Event or Project *
            </label>

            {speechSupported && (
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  listening
                    ? "animate-pulse bg-rose-600 text-white"
                    : "bg-stone-900 text-amber-200 hover:bg-stone-800"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" />
                    Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />
                    Speak Your Request
                  </>
                )}
              </button>
            )}
          </div>

          <textarea
            id="event-desc"
            rows={3}
            required
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
            placeholder="e.g. Outdoor garden wedding in Singapore for 100 guests. Looking for a warm acoustic singer (English & Mandarin) and a documentary photographer..."
            className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
          />

          {/* Quick Example Prompts */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setEventDescription(prompt)}
                className="rounded-lg bg-stone-100 px-2.5 py-1 text-left text-[11px] font-medium text-stone-600 transition hover:bg-amber-50 hover:text-amber-900"
              >
                Try example {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-date"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
            >
              Preferred Date (optional)
            </label>
            <div className="relative mt-1.5">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="event-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-sgd"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
            >
              Target Budget in SGD (optional)
            </label>
            <input
              id="budget-sgd"
              type="number"
              min={100}
              step={50}
              value={budgetSGD}
              onChange={(e) => setBudgetSGD(e.target.value)}
              placeholder="e.g. 2000"
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Preferred Languages (optional)
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = languages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Matching collective artists...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-amber-300" />
              Get AI Recommendations
            </>
          )}
        </button>
      </form>

      {/* Results Section */}
      {result && (
        <div className="mt-10 space-y-8">
          {/* Summary + Listen Button */}
          <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Concierge Recommendation
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {result.checkedDate && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-700 ring-1 ring-amber-200">
                    {result.availablePoolCount} artists available on{" "}
                    {result.checkedDate}
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleSpeakSummary}
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-stone-800"
                >
                  {speaking ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-amber-300" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                      Listen
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-base leading-relaxed text-stone-800">
              {result.summary}
            </p>

            {result.suggestedPlan.length > 0 && (
              <ul className="mt-4 space-y-1.5 border-t border-amber-200/70 pt-4 text-sm text-stone-700">
                {result.suggestedPlan.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Matched Talents */}
          {result.matchedTalents.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                Recommended Sample Artists
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.matchedTalents.map(({ talent, reason }) => (
                  <Link
                    key={talent.id}
                    href={`/talent/${talent.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-stone-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center gap-3.5">
                        <Avatar
                          name={talent.name}
                          photoUrl={talent.photoUrl}
                          sizeClass="h-12 w-12 text-xs"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-stone-900 group-hover:text-amber-800">
                            {talent.name}
                          </h3>
                          <p className="text-xs font-medium capitalize text-stone-500">
                            {talent.role} · {talent.languages.join(", ")}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-stone-700">
                        {reason}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                      <span className="font-semibold text-amber-700">
                        From S${talent.rateFrom} SGD (Sample pricing)
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-stone-900">
                        View profile
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matched Packages */}
          {result.matchedPackages.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                Recommended Packages
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.matchedPackages.map(({ pkg, reason }) => (
                  <Link
                    key={pkg.id}
                    href={`/packages#${pkg.category}`}
                    className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-stone-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-stone-700">
                        {pkg.category}
                      </span>
                      <span className="text-xs font-semibold text-amber-700">
                        S${pkg.priceSGD.toLocaleString()} SGD · Sample pricing
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-stone-900 group-hover:text-amber-800">
                      {pkg.name}
                    </h3>
                    <p className="mt-2 text-sm text-stone-600">{reason}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
