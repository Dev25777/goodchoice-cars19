import type { Body, Fuel, Gearbox, ImgCat, VStatus } from "./labels";

export type PublicImage = { id: string; url: string; alt: string | null; category: ImgCat; isCover: boolean };

/** The customer-facing vehicle shape. Never includes registrationNumber or internal notes. */
export type PublicVehicle = {
  id: string;
  stockCode: string;
  slug: string;
  make: string;
  model: string;
  variant: string | null;
  manufacturingYear: number | null;
  registrationYear: number | null;
  registrationState: string | null;
  kmDriven: number | null;
  fuelType: Fuel | null;
  transmission: Gearbox | null;
  engineCc: number | null;
  bodyType: Body | null;
  exteriorColour: string | null;
  interiorColour: string | null;
  ownerCount: number | null;
  insuranceValidTill: string | null;
  insuranceType: string | null;
  registrationValidTill: string | null;
  serviceHistory: string | null;
  accidentDeclaration: string | null;
  condition: string | null;
  knownDefects: string | null;
  price: number | null;
  previousPrice: number | null;
  negotiable: boolean | null;
  location: string;
  status: VStatus;
  isFeatured: boolean;
  isLuxury: boolean;
  isSample: boolean;
  rcVerified: boolean;
  rcVerifiedAt: string | null;
  description: string | null;
  highlights: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  createdAt: string;
  soldAt: string | null;
  images: PublicImage[];
  videos: { id: string; url: string; title: string | null; provider: string | null }[];
  features: { group: string; label: string }[];
  inspection: { inspectedAt: string | null; inspectorName: string | null; summary: string | null; reportUrl: string | null } | null;
  documents: { type: string; title: string; url: string | null; verified: boolean; verifiedAt: string | null }[];
};

export type VehicleCardData = Pick<
  PublicVehicle,
  | "id" | "slug" | "stockCode" | "make" | "model" | "variant" | "manufacturingYear" | "kmDriven" | "fuelType"
  | "transmission" | "ownerCount" | "price" | "previousPrice" | "status" | "bodyType" | "isSample" | "isLuxury" | "createdAt"
> & { cover: PublicImage | null };

export type TestimonialData = {
  id: string;
  authorName: string;
  location: string | null;
  rating: number | null;
  body: string;
  source: string;
  sourceUrl: string | null;
  reviewDate: string | null;
  photoUrl: string | null;
};

export type FaqData = { id: string; question: string; answer: string; category: string };

export type BlogPostData = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  author: string;
  tags: string[];
  publishedAt: string | null;
  updatedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
};
