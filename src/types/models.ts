export type TalentRole = "singer" | "photographer" | "videographer";

export interface Talent {
  id: string;
  slug: string;
  name: string;
  role: TalentRole;
  bio: string;
  genres: string[];
  languages: string[];
  skills: string[];
  portfolioLinks: string[];
  /** Starting rate in SGD (Sample pricing) */
  rateFrom: number;
  /** Unavailable dates in YYYY-MM-DD format */
  unavailableDates: string[];
  ownerEmail: string;
  /** Placeholder avatar URL */
  photoUrl: string;
  /** Optional flag for homepage spotlight */
  featured?: boolean;
  /** Explicit marker for seeded sample profiles */
  isSample?: boolean;
}

export type PackageCategory =
  | "wedding"
  | "singing"
  | "photography"
  | "videography"
  | "editing";

export interface RolesRequired {
  singer: number;
  photographer: number;
  videographer: number;
}

export interface ServicePackage {
  id: string;
  category: PackageCategory;
  name: string;
  description: string;
  /** Package price in SGD (Sample pricing) */
  priceSGD: number;
  includes: string[];
  rolesRequired: RolesRequired;
  /** Pricing disclaimer label */
  pricingNote?: string;
}

export type Package = ServicePackage;

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  organisation?: string;
  createdAt: string;
}

export type EnquiryStatus =
  | "new"
  | "in_review"
  | "quoted"
  | "converted"
  | "closed";

export interface Enquiry {
  id: string;
  clientId?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  eventDate: string; // YYYY-MM-DD
  eventLocation?: string;
  talentSlug?: string;
  packageId?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Booking {
  id: string;
  clientId: string;
  enquiryId?: string;
  packageId?: string;
  talentIds: string[];
  eventDate: string; // YYYY-MM-DD
  venue: string;
  agreedPriceSGD: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}
