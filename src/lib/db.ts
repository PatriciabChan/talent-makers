import type {
  CollectionReference,
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { getAdminFirestore } from "./firebase-admin";
import type {
  AppUser,
  Booking,
  Client,
  Enquiry,
  PackageCategory,
  Proposal,
  ServicePackage,
  Talent,
} from "../types/models";

export const COLLECTIONS = {
  talents: "talents",
  packages: "packages",
  clients: "clients",
  enquiries: "enquiries",
  bookings: "bookings",
  users: "users",
  proposals: "proposals",
} as const;

function createConverter<T extends { id: string }>(): FirestoreDataConverter<T> {
  return {
    toFirestore(modelObject: T): DocumentData {
      const { id: _id, ...rest } = modelObject;
      void _id;
      return rest;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): T {
      const data = snapshot.data();
      return {
        ...(data as Omit<T, "id">),
        id: snapshot.id,
      } as T;
    },
  };
}

export function getTypedCollections() {
  const { db, error } = getAdminFirestore();
  if (!db) {
    return { collections: null, error };
  }

  return {
    collections: {
      talents: db
        .collection(COLLECTIONS.talents)
        .withConverter(createConverter<Talent>()) as CollectionReference<Talent>,
      packages: db
        .collection(COLLECTIONS.packages)
        .withConverter(
          createConverter<ServicePackage>()
        ) as CollectionReference<ServicePackage>,
      clients: db
        .collection(COLLECTIONS.clients)
        .withConverter(createConverter<Client>()) as CollectionReference<Client>,
      enquiries: db
        .collection(COLLECTIONS.enquiries)
        .withConverter(
          createConverter<Enquiry>()
        ) as CollectionReference<Enquiry>,
      bookings: db
        .collection(COLLECTIONS.bookings)
        .withConverter(
          createConverter<Booking>()
        ) as CollectionReference<Booking>,
      users: db
        .collection(COLLECTIONS.users)
        .withConverter(createConverter<AppUser>()) as CollectionReference<AppUser>,
      proposals: db
        .collection(COLLECTIONS.proposals)
        .withConverter(
          createConverter<Proposal>()
        ) as CollectionReference<Proposal>,
    },
  };
}

const ROLE_ORDER: Record<Talent["role"], number> = {
  singer: 0,
  photographer: 1,
  videographer: 2,
};

export async function fetchAllTalents(): Promise<{
  talents: Talent[];
  dbReady: boolean;
  error?: string;
}> {
  const { collections, error } = getTypedCollections();
  if (!collections) {
    return { talents: [], dbReady: false, error };
  }

  try {
    const snapshot = await collections.talents.get();
    const talents = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => {
        const roleDiff = ROLE_ORDER[a.role] - ROLE_ORDER[b.role];
        if (roleDiff !== 0) return roleDiff;
        return a.name.localeCompare(b.name);
      });

    return { talents, dbReady: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query Firestore talents.";
    return { talents: [], dbReady: false, error: message };
  }
}

export async function fetchTalentBySlug(slug: string): Promise<{
  talent: Talent | null;
  dbReady: boolean;
  error?: string;
}> {
  const { collections, error } = getTypedCollections();
  if (!collections) {
    return { talent: null, dbReady: false, error };
  }

  try {
    const snapshot = await collections.talents
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return { talent: null, dbReady: true };
    }

    return { talent: snapshot.docs[0].data(), dbReady: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query talent profile.";
    return { talent: null, dbReady: false, error: message };
  }
}

const CATEGORY_ORDER: Record<PackageCategory, number> = {
  wedding: 0,
  singing: 1,
  photography: 2,
  videography: 3,
  editing: 4,
};

export async function fetchAllPackages(): Promise<{
  packages: ServicePackage[];
  dbReady: boolean;
  error?: string;
}> {
  const { collections, error } = getTypedCollections();
  if (!collections) {
    return { packages: [], dbReady: false, error };
  }

  try {
    const snapshot = await collections.packages.get();
    const packages = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => {
        const catDiff =
          CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
        if (catDiff !== 0) return catDiff;
        return a.priceSGD - b.priceSGD;
      });

    return { packages, dbReady: true };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to query Firestore packages.";
    return { packages: [], dbReady: false, error: message };
  }
}
