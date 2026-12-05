"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { Loader2, LogOut } from "lucide-react";
import {
  getFirebaseClientAuth,
  googleProvider,
  isClientFirebaseConfigured,
} from "@/lib/firebase-client";
import type { UserRole } from "@/types/models";

function destinationForRole(role: UserRole): string {
  if (role === "talent") return "/talent/dashboard";
  if (role === "admin") return "/admin";
  return "/client";
}

export function GoogleSignInButton({
  redirectOnSuccess = true,
}: {
  redirectOnSuccess?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    if (!isClientFirebaseConfigured()) {
      setError(
        "Client Firebase config (NEXT_PUBLIC_FIREBASE_*) is missing in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseClientAuth();
      const credential = await signInWithPopup(auth, googleProvider);
      const idToken = await credential.user.getIdToken();

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const data = (await res.json()) as {
        user?: { role: UserRole };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Failed to verify sign-in on server.");
        return;
      }

      if (redirectOnSuccess) {
        router.push(destinationForRole(data.user.role));
      }
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Google sign-in was cancelled."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleSignIn}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in with Google...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continue with Google
          </>
        )}
      </button>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
          {error}
        </p>
      )}
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      if (isClientFirebaseConfigured()) {
        await signOut(getFirebaseClientAuth());
      }
      await fetch("/api/auth/session", { method: "DELETE" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 shadow-sm transition hover:bg-stone-100 disabled:opacity-60"
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}

export function EmailPasswordSignInForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [accountType, setAccountType] = useState<"client" | "talent">("client");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isClientFirebaseConfigured()) {
      setError(
        "Client Firebase config (NEXT_PUBLIC_FIREBASE_*) is missing in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseClientAuth();
      const credential =
        mode === "register"
          ? await createUserWithEmailAndPassword(auth, email.trim(), password)
          : await signInWithEmailAndPassword(auth, email.trim(), password);

      if (mode === "register" && displayName.trim()) {
        await updateProfile(credential.user, {
          displayName: displayName.trim(),
        });
      }

      const idToken = await credential.user.getIdToken(true);

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken,
          ...(mode === "register"
            ? { accountType, displayName: displayName.trim() }
            : {}),
        }),
      });

      const data = (await res.json()) as {
        user?: { role: UserRole };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Failed to verify sign-in on server.");
        return;
      }

      router.push(destinationForRole(data.user.role));
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === "register"
            ? "Could not register account."
            : "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Sign In / Register Toggle */}
      <div className="grid grid-cols-2 rounded-xl bg-stone-100 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
          }}
          className={`rounded-lg py-1.5 transition ${
            mode === "signin"
              ? "bg-white text-stone-900 shadow-sm"
              : "text-stone-500 hover:text-stone-800"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`rounded-lg py-1.5 transition ${
            mode === "register"
              ? "bg-white text-stone-900 shadow-sm"
              : "text-stone-500 hover:text-stone-800"
          }`}
        >
          Register Account
        </button>
      </div>

      {mode === "register" && (
        <>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Account Type
            </label>
            <div className="mt-1 grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setAccountType("client")}
                className={`rounded-xl border px-3 py-2 transition ${
                  accountType === "client"
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-stone-50 text-stone-700"
                }`}
              >
                Client (Book Talent)
              </button>
              <button
                type="button"
                onClick={() => setAccountType("talent")}
                className={`rounded-xl border px-3 py-2 transition ${
                  accountType === "talent"
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-stone-50 text-stone-700"
                }`}
              >
                Artist (Create Profile)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Your Name *
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Aiman Hakim"
              className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Password
        </label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-stone-100 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {mode === "register" ? "Creating account..." : "Signing in..."}
          </>
        ) : mode === "register" ? (
          "Create Account"
        ) : (
          "Sign in with Email & Password"
        )}
      </button>
    </form>
  );
}
