/**
 * Display labels for enum values. Kept free of Prisma imports so it can be
 * used in client components without pulling the database client into bundles.
 */
export const FUEL_LABELS = {
  PETROL: "Petrol",
  DIESEL: "Diesel",
  CNG: "CNG",
  PETROL_CNG: "Petrol + CNG",
  LPG: "LPG",
  HYBRID: "Hybrid",
  ELECTRIC: "Electric",
} as const;
export type Fuel = keyof typeof FUEL_LABELS;

export const TRANSMISSION_LABELS = {
  MANUAL: "Manual",
  AUTOMATIC: "Automatic",
  AMT: "AMT",
  CVT: "CVT",
  DCT: "DCT",
} as const;
export type Gearbox = keyof typeof TRANSMISSION_LABELS;
export const AUTOMATIC_TYPES: Gearbox[] = ["AUTOMATIC", "AMT", "CVT", "DCT"];

export const BODY_LABELS = {
  HATCHBACK: "Hatchback",
  SEDAN: "Sedan",
  SUV: "SUV",
  COMPACT_SUV: "Compact SUV",
  MUV: "MUV",
  COUPE: "Coupé",
  CONVERTIBLE: "Convertible",
  PICKUP: "Pickup",
  VAN: "Van",
} as const;
export type Body = keyof typeof BODY_LABELS;

export const STATUS_LABELS = {
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
  COMING_SOON: "Coming soon",
  UNDER_INSPECTION: "Under inspection",
} as const;
export type VStatus = keyof typeof STATUS_LABELS;
/** Statuses shown in the public inventory. SOLD lives in the archive only. */
export const PUBLIC_STATUSES: VStatus[] = ["AVAILABLE", "RESERVED", "COMING_SOON", "UNDER_INSPECTION"];

export const LEAD_STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  INTERESTED: "Interested",
  VISIT_SCHEDULED: "Visit scheduled",
  NEGOTIATION: "Negotiation",
  CONVERTED: "Converted",
  LOST: "Lost",
} as const;
export type LStatus = keyof typeof LEAD_STATUS_LABELS;

export const ENQUIRY_TYPE_LABELS = {
  PURCHASE: "Car purchase",
  WHATSAPP: "WhatsApp",
  TEST_DRIVE: "Test drive",
  SHOWROOM_VISIT: "Showroom visit",
  CALLBACK: "Callback",
  SELL: "Sell car",
  EXCHANGE: "Exchange",
  FINANCE: "Finance",
  INSURANCE: "Insurance",
  GENERAL: "General",
} as const;
export type EType = keyof typeof ENQUIRY_TYPE_LABELS;

export const ENQUIRY_CODE_PREFIX: Record<EType, string> = {
  PURCHASE: "BUY",
  WHATSAPP: "WA",
  TEST_DRIVE: "TD",
  SHOWROOM_VISIT: "VISIT",
  CALLBACK: "CB",
  SELL: "SELL",
  EXCHANGE: "EXCH",
  FINANCE: "FIN",
  INSURANCE: "INS",
  GENERAL: "GEN",
};

export const LEAD_SOURCE_LABELS = {
  WEBSITE: "Website",
  WHATSAPP: "WhatsApp",
  PHONE: "Phone",
  WALK_IN: "Walk-in",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  GOOGLE: "Google",
  REFERRAL: "Referral",
  OTHER: "Other",
} as const;

export const IMAGE_CATEGORY_LABELS = {
  EXTERIOR: "Exterior",
  INTERIOR: "Interior",
  DASHBOARD: "Dashboard & odometer",
  ENGINE: "Engine bay",
  TYRES: "Tyres & wheels",
  CONDITION: "Condition",
  OTHER: "Other",
} as const;
export type ImgCat = keyof typeof IMAGE_CATEGORY_LABELS;

export const ROLE_LABELS = {
  SUPER_ADMIN: "Owner / Super Admin",
  MANAGER: "Manager",
  SALES_EXECUTIVE: "Sales Executive",
  INVENTORY_MANAGER: "Inventory Manager",
  MARKETING_MANAGER: "Marketing Manager",
} as const;
export type RoleKey = keyof typeof ROLE_LABELS;

export const COMPARE_MAX = 4;

export const DOC_TYPES = ["RC", "INSURANCE", "SERVICE_RECORD", "INSPECTION_REPORT", "PUC", "OTHER"] as const;
export const DOC_TYPE_LABELS: Record<(typeof DOC_TYPES)[number], string> = {
  RC: "Registration certificate",
  INSURANCE: "Insurance",
  SERVICE_RECORD: "Service record",
  INSPECTION_REPORT: "Inspection report",
  PUC: "PUC certificate",
  OTHER: "Other",
};
