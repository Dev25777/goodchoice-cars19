import { BUSINESS_DEFAULTS } from "@/config/site";

export function vehicleName(v: { make: string; model: string; variant?: string | null; manufacturingYear?: number | null }) {
  return [v.manufacturingYear, v.make, v.model, v.variant].filter(Boolean).join(" ");
}

export function waLink(text: string, number: string = BUSINESS_DEFAULTS.whatsapp) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** The exact pre-filled message requested by the business. */
export function vehicleEnquiryMessage(name: string, url?: string) {
  return `Hello Good Choice Cars, I am interested in your ${name}. Please share the complete details, final price and availability.${url ? `\n${url}` : ""}`;
}

export const WA_MESSAGES = {
  general: "Hello Good Choice Cars, I would like to know more about the cars you have available.",
  sell: "Hello Good Choice Cars, I would like to sell my car. Please let me know the next steps.",
  exchange: "Hello Good Choice Cars, I would like to exchange my current car for one of yours.",
  finance: "Hello Good Choice Cars, I would like help with car finance.",
  insurance: "Hello Good Choice Cars, I would like help with my car insurance renewal.",
  followUp: (code: string) => `Hello Good Choice Cars, I just submitted an enquiry on your website. My enquiry ID is ${code}.`,
};

export function telLink(phone: string = BUSINESS_DEFAULTS.phone) {
  return `tel:${phone.replace(/\s/g, "")}`;
}
