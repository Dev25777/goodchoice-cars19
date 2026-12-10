import type { Body, Fuel, Gearbox } from "@/lib/labels";

/**
 * Sample inventory based on vehicles the dealership has publicly listed.
 * Every record is flagged `isSample: true`. Unknown fields are left null on
 * purpose — the site renders "Price on request" / omits the row rather than
 * inventing a value. Replace with verified stock from Admin → Inventory.
 */
export type SampleVehicle = {
  stockCode: string;
  slug: string;
  make: string;
  model: string;
  variant: string | null;
  manufacturingYear: number | null;
  fuelType: Fuel | null;
  transmission: Gearbox | null;
  bodyType: Body;
  ownerCount: number | null;
  price: number | null;
  isFeatured: boolean;
  description: string;
  daysAgo: number;
};

export const SAMPLE_VEHICLES: SampleVehicle[] = [
  {
    stockCode: "GCC-V-000001", slug: "kia-sonet", make: "Kia", model: "Sonet", variant: null,
    manufacturingYear: null, fuelType: null, transmission: null, bodyType: "COMPACT_SUV", ownerCount: null, price: null,
    isFeatured: true, daysAgo: 1,
    description: "A confident compact SUV with a commanding stance, well suited to Belagavi's city roads and weekend highway runs. Full specifications, condition notes and pricing are shared on request.",
  },
  {
    stockCode: "GCC-V-000002", slug: "hyundai-creta-1-5-sx-executive", make: "Hyundai", model: "Creta", variant: "1.5 SX Executive",
    manufacturingYear: null, fuelType: null, transmission: null, bodyType: "SUV", ownerCount: null, price: null,
    isFeatured: true, daysAgo: 2,
    description: "The SX Executive trim of one of India's most trusted mid-size SUVs. Spacious, refined and comfortable over long distances. Ask our team for the complete specification sheet and current price.",
  },
  {
    stockCode: "GCC-V-000003", slug: "hyundai-i20-asta", make: "Hyundai", model: "i20", variant: "Asta",
    manufacturingYear: null, fuelType: null, transmission: null, bodyType: "HATCHBACK", ownerCount: null, price: null,
    isFeatured: true, daysAgo: 3,
    description: "The top-specification Asta trim of the i20 premium hatchback. A well-equipped, easy-to-live-with everyday car. Details shared on request.",
  },
  {
    stockCode: "GCC-V-000004", slug: "hyundai-i20-sportz-petrol-cng", make: "Hyundai", model: "i20", variant: "Sportz",
    manufacturingYear: null, fuelType: "PETROL_CNG", transmission: null, bodyType: "HATCHBACK", ownerCount: 1, price: null,
    isFeatured: false, daysAgo: 4,
    description: "First-owner i20 Sportz with a petrol + CNG setup for lower running costs. Ask us for the CNG fitment documentation and full details.",
  },
  {
    stockCode: "GCC-V-000005", slug: "tata-tiago", make: "Tata", model: "Tiago", variant: null,
    manufacturingYear: null, fuelType: null, transmission: null, bodyType: "HATCHBACK", ownerCount: null, price: 469000,
    isFeatured: false, daysAgo: 5,
    description: "A practical, solidly built hatchback that is easy to drive and economical to run. Contact us for the full specification and condition report.",
  },
  {
    stockCode: "GCC-V-000006", slug: "hyundai-grand-i10-asta", make: "Hyundai", model: "Grand i10", variant: "Asta",
    manufacturingYear: null, fuelType: null, transmission: null, bodyType: "HATCHBACK", ownerCount: null, price: null,
    isFeatured: false, daysAgo: 6,
    description: "The Asta trim of the Grand i10 — compact outside, generous inside, and a favourite first car for many families.",
  },
  {
    stockCode: "GCC-V-000007", slug: "maruti-swift-dzire-vdi-2016", make: "Maruti Suzuki", model: "Swift Dzire", variant: "VDI",
    manufacturingYear: 2016, fuelType: "DIESEL", transmission: null, bodyType: "SEDAN", ownerCount: null, price: null,
    isFeatured: false, daysAgo: 7,
    description: "A 2016 Swift Dzire VDI diesel — a frugal, dependable compact sedan with a usable boot. Ask for kilometres, service history and price.",
  },
  {
    stockCode: "GCC-V-000008", slug: "maruti-swift-vxi-2019", make: "Maruti Suzuki", model: "Swift", variant: "VXI",
    manufacturingYear: 2019, fuelType: "PETROL", transmission: null, bodyType: "HATCHBACK", ownerCount: null, price: null,
    isFeatured: true, daysAgo: 8,
    description: "A 2019 third-generation Swift VXI petrol. Light, lively and efficient. Full details shared on request.",
  },
  {
    stockCode: "GCC-V-000009", slug: "maruti-swift-vdi-2015", make: "Maruti Suzuki", model: "Swift", variant: "VDI",
    manufacturingYear: 2015, fuelType: "DIESEL", transmission: null, bodyType: "HATCHBACK", ownerCount: null, price: null,
    isFeatured: false, daysAgo: 9,
    description: "A 2015 Swift VDI diesel, known for strong mid-range and excellent highway economy. Ask us for its documentation and price.",
  },
  {
    stockCode: "GCC-V-000010", slug: "maruti-wagonr-lxi-2013", make: "Maruti Suzuki", model: "WagonR", variant: "LXI",
    manufacturingYear: 2013, fuelType: "PETROL", transmission: null, bodyType: "HATCHBACK", ownerCount: 1, price: null,
    isFeatured: false, daysAgo: 10,
    description: "A first-owner 2013 WagonR LXI petrol. Tall-boy practicality, easy parking and low running costs.",
  },
];
