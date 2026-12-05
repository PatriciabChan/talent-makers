import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTypedCollections } from "./db";
import { loadAdminEmails } from "./env";
import { getAdminAuth } from "./firebase-admin";
import type { AppUser, UserRole } from "@/types/models";

export const SESSION_COOKIE_NAME = "tm_session";

/**
 * Determines role for a verified email:
 * 1. If in ADMIN_EMAILS -> "admin"
 * 2. Else if matches a talent's ownerEmail -> "talent"
 * 3. Otherwise -> "client"
 */
export async function resolveUserRoleForEmail(email: string): Promise<{
  role: UserRole;
  talentId?: string;
  talentSlug?: string;
}> {
  const normalized = email.trim().toLowerCase();
  const adminEmails = loadAdminEmails();

  if (adminEmails.includes(normalized)) {
    return { role: "admin" };
  }

  const { collections } = getTypedCollections();
  if (collections) {
    const snap = await collections.talents
      .where("ownerEmail", "==", normalized)
      .limit(1)
      .get();

    if (!snap.empty) {
      const talent = snap.docs[0].data();
      return {
        role: "talent",
        talentId: talent.id,
        talentSlug: talent.slug,
      };
    }

    // Fallback case-insensitive check in case ownerEmail has mixed casing
    const allSnap = await collections.talents.get();
    const matched = allSnap.docs
      .map((d) => d.data())
      .find((t) => t.ownerEmail?.trim().toLowerCase() === normalized);
    if (matched) {
      return {
        role: "talent",
        talentId: matched.id,
        talentSlug: matched.slug,
      };
    }
  }

  return { role: "client" };
}

/**
 * Verifies the HTTP-only session cookie on the server and returns the Firestore user profile.
 */
export async function getCurrentUser(): Promise<AppUser | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) return null;

    const { auth } = getAdminAuth();
    const { collections } = getTypedCollections();
    if (!auth || !collections) return null;

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const userDoc = await collections.users.doc(decoded.uid).get();

    if (!userDoc.exists) {
      return null;
    }

    return userDoc.data() ?? null;
  } catch {
    return null;
  }
}

/**
 * Server Component guard: redirects to /login if unauthenticated,
 * or /unauthorized if the user's role is not in `allowedRoles`.
 */
export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(user.role)) {
    redirect("/unauthorized");
  }
  return user;
}

/**
 * API route guard: verifies either `Authorization: Bearer <idToken>` or `tm_session` cookie.
 */
export async function verifyApiUser(
  request: Request,
  allowedRoles?: UserRole[]
): Promise<{
  user: AppUser | null;
  error?: string;
  status?: number;
}> {
  const { auth } = getAdminAuth();
  const { collections } = getTypedCollections();
  if (!auth || !collections) {
    return {
      user: null,
      error: "Firebase Admin is not configured.",
      status: 500,
    };
  }

  let uid: string | null = null;

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();
    try {
      const decoded = await auth.verifyIdToken(idToken, true);
      uid = decoded.uid;
    } catch {
      return {
        user: null,
        error: "Invalid or expired Firebase ID token.",
        status: 401,
      };
    }
  } else {
    try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      if (sessionCookie) {
        const decoded = await auth.verifySessionCookie(sessionCookie, true);
        uid = decoded.uid;
      }
    } catch {
      return {
        user: null,
        error: "Session expired. Please sign in again.",
        status: 401,
      };
    }
  }

  if (!uid) {
    return { user: null, error: "Authentication required.", status: 401 };
  }

  const userDoc = await collections.users.doc(uid).get();
  if (!userDoc.exists) {
    return { user: null, error: "User record not found.", status: 401 };
  }

  const user = userDoc.data()!;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: `Forbidden: requires role ${allowedRoles.join(" or ")}.`,
      status: 403,
    };
  }

  return { user };
}
