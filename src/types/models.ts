export type TalentRole = "singer" | "photographer" | "videographer";

export type PortfolioItemType = "image" | "video" | "audio";

export interface PortfolioItem {
  type: PortfolioItemType;
  url: string;
  title: string;
  caption?: string;
}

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
  portfolio?: PortfolioItem[];
  /** Starting rate in SGD (Sample pricing) */
  rateFrom: number;
  /** Unavailable dates in YYYY-MM-DD format */
  unavailableDates: string[];
  ownerUid?: string;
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
  clientUid?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  eventDate: string; // YYYY-MM-DD
  eventLocation?: string;
  talentSlug?: string;
  talentIds?: string[];
  talentNames?: string[];
  packageId?: string;
  packageName?: string;
  message: string;
  recipientEmails?: string[];
  dispatchStatus?: "sent" | "logged";
  status: EnquiryStatus;
  createdAt: string;
}

export type UserRole = "talent" | "client" | "admin";

export interface AppUser {
  id: string; // uid
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  role: UserRole;
  talentId?: string;
  talentSlug?: string;
  createdAt: string;
}

export type ProposalStatus = "draft" | "approved" | "sent" | "accepted";

export interface Proposal {
  id: string;
  enquiryId?: string;
  clientId?: string;
  clientEmail: string;
  clientName?: string;
  title: string;
  talentIds: string[];
  talentNames?: string[];
  packageId?: string;
  packageName?: string;
  totalPriceSGD: number;
  notes: string;
  status: ProposalStatus;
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
