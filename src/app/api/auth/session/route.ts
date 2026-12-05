import { NextResponse } from "next/server";
import {
  getCurrentUser,
  resolveUserRoleForEmail,
  SESSION_COOKIE_NAME,
} from "@/lib/auth-server";
import { getTypedCollections } from "@/lib/db";
import { getAdminAuth } from "@/lib/firebase-admin";
import type { AppUser } from "@/types/models";

const FIVE_DAYS_MS = 60 * 60 * 24 * 5 * 1000;

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      idToken?: string;
      accountType?: "client" | "talent";
      displayName?: string;
    };
    const idToken = body.idToken?.trim();

    if (!idToken) {
      return NextResponse.json(
        { error: "Missing Firebase ID token." },
        { status: 400 }
      );
    }

    const { auth, error: authErr } = getAdminAuth();
    const { collections, error: dbErr } = getTypedCollections();
    if (!auth || !collections) {
      return NextResponse.json(
        { error: authErr || dbErr || "Firebase Admin is not configured." },
        { status: 500 }
      );
    }

    const decoded = await auth.verifyIdToken(idToken, true);
    const email = (decoded.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "Google account email is required." },
        { status: 400 }
      );
    }

    const userRef = collections.users.doc(decoded.uid);
    const existingDoc = await userRef.get();

    let appUser: AppUser;

    if (!existingDoc.exists) {
      // On first sign-in, create users/{uid} with resolved role
      const resolved = await resolveUserRoleForEmail(email);
      const finalRole =
        resolved.role === "client" && body.accountType === "talent"
          ? "talent"
          : resolved.role;

      appUser = {
        id: decoded.uid,
        uid: decoded.uid,
        email,
        displayName:
          body.displayName?.trim() ||
          decoded.name ||
          email.split("@")[0] ||
          "Talent Makers User",
        ...(decoded.picture ? { photoUrl: decoded.picture } : {}),
        role: finalRole,
        ...(resolved.talentId ? { talentId: resolved.talentId } : {}),
        ...(resolved.talentSlug ? { talentSlug: resolved.talentSlug } : {}),
        createdAt: new Date().toISOString(),
      };
      await userRef.set(appUser);
    } else {
      // Re-sync role if ADMIN_EMAILS or talent ownerEmail changed since last sign-in
      const existing = existingDoc.data()!;
      const resolved = await resolveUserRoleForEmail(email);
      const preservedTalentRole =
        existing.role === "talent" && resolved.role === "client"
          ? "talent"
          : resolved.role;
      appUser = {
        ...existing,
        role: preservedTalentRole,
        talentId: resolved.talentId ?? existing.talentId,
        talentSlug: resolved.talentSlug ?? existing.talentSlug,
        displayName: decoded.name || existing.displayName,
        ...(decoded.picture ? { photoUrl: decoded.picture } : {}),
      };
      await userRef.set(appUser, { merge: true });
    }

    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: FIVE_DAYS_MS,
    });

    const response = NextResponse.json({ user: appUser });
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: FIVE_DAYS_MS / 1000,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to verify Firebase ID token.",
      },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ signedOut: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
