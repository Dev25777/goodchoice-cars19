import type { PublicVehicle } from "./types";
import { BODY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./labels";
import { formatDate, formatKm, formatNumber, ordinalOwner } from "./utils";

export type SpecRow = { label: string; value: string | null };

/** Customer-facing specification rows. `null` renders as "On request". */
export function specRows(v: PublicVehicle): SpecRow[] {
  return [
    { label: "Make", value: v.make },
    { label: "Model", value: v.model },
    { label: "Variant", value: v.variant },
    { label: "Manufacturing year", value: v.manufacturingYear?.toString() ?? null },
    { label: "Registration year", value: v.registrationYear?.toString() ?? null },
    { label: "Registration state", value: v.registrationState },
    { label: "Kilometres", value: formatKm(v.kmDriven) },
    { label: "Fuel", value: v.fuelType ? FUEL_LABELS[v.fuelType] : null },
    { label: "Transmission", value: v.transmission ? TRANSMISSION_LABELS[v.transmission] : null },
    { label: "Engine", value: v.engineCc ? `${formatNumber(v.engineCc)} cc` : null },
    { label: "Body type", value: v.bodyType ? BODY_LABELS[v.bodyType] : null },
    { label: "Exterior colour", value: v.exteriorColour },
    { label: "Interior colour", value: v.interiorColour },
    { label: "Ownership", value: ordinalOwner(v.ownerCount) },
    { label: "Insurance", value: [v.insuranceType, v.insuranceValidTill && `valid till ${formatDate(v.insuranceValidTill)}`].filter(Boolean).join(", ") || null },
    { label: "Registration valid till", value: formatDate(v.registrationValidTill) },
    { label: "Location", value: v.location },
    { label: "Stock ID", value: v.stockCode },
  ];
}

export type TrustItem = { label: string; state: "documented" | "pending"; detail: string; href?: string };

/**
 * Trust information built strictly from recorded data. "documented" is only
 * used where a record exists; "verified" wording only where verification was recorded.
 */
export function trustItems(v: PublicVehicle): TrustItem[] {
  const items: TrustItem[] = [];
  items.push(
    v.inspection
      ? { label: "Inspection report", state: "documented", detail: [v.inspection.inspectedAt && `Inspected on ${formatDate(v.inspection.inspectedAt)}`, v.inspection.inspectorName && `by ${v.inspection.inspectorName}`, v.inspection.summary].filter(Boolean).join(" · "), href: v.inspection.reportUrl ?? undefined }
      : { label: "Inspection report", state: "pending", detail: "No inspection report has been published for this car yet. Ask us for its current status." },
  );
  items.push(
    v.serviceHistory
      ? { label: "Service history", state: "documented", detail: v.serviceHistory }
      : { label: "Service history", state: "pending", detail: "Service records, where available, are shared on request." },
  );
  items.push(
    v.ownerCount != null
      ? { label: "Ownership", state: "documented", detail: `${ordinalOwner(v.ownerCount)}${v.rcVerified ? ", as recorded on the RC" : " (declared)"}.` }
      : { label: "Ownership", state: "pending", detail: "Ownership details are shared on request." },
  );
  const insDoc = v.documents.find((d) => d.type === "INSURANCE" && d.verified);
  items.push(
    v.insuranceValidTill || v.insuranceType
      ? { label: "Insurance", state: "documented", detail: `${[v.insuranceType, v.insuranceValidTill && `valid till ${formatDate(v.insuranceValidTill)}`].filter(Boolean).join(", ")}${insDoc ? `. Policy document checked by our team${insDoc.verifiedAt ? ` on ${formatDate(insDoc.verifiedAt)}` : ""}.` : "."}` }
      : { label: "Insurance", state: "pending", detail: "Insurance details are shared on request." },
  );
  items.push(
    v.rcVerified
      ? { label: "RC / documents", state: "documented", detail: `Registration certificate checked by our team${v.rcVerifiedAt ? ` on ${formatDate(v.rcVerifiedAt)}` : ""}.` }
      : { label: "RC / documents", state: "pending", detail: "Document verification for this listing is in progress. Copies are shared before you commit." },
  );
  const disclosures = [v.accidentDeclaration, v.knownDefects].filter(Boolean).join(" ");
  items.push(
    disclosures
      ? { label: "Disclosures", state: "documented", detail: disclosures }
      : { label: "Disclosures", state: "pending", detail: "No disclosures have been recorded for this listing yet. Please ask us directly about condition and history." },
  );
  return items;
}

export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m?.[1] ?? null;
}
