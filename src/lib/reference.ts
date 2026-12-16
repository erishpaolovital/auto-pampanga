// Mirrors db/seed.sql. Keep the two in sync.

export const BARANGAYS = [
  "Alasas", "Baliti", "Bulaon", "Calulut", "Del Carmen", "Del Pilar", "Del Rosario",
  "Dela Paz Norte", "Dela Paz Sur", "Dolores", "Juliana", "Lara", "Lourdes", "Magliman",
  "Maimpis", "Malino", "Malpitic", "Pandaras", "Panipuan", "Pulung Bulu", "Quebiawan",
  "Saguin", "San Agustin", "San Felipe", "San Isidro", "San Jose", "San Juan",
  "San Nicolas", "San Pedro", "Santa Lucia", "Santa Teresita", "Santo Niño",
  "Santo Rosario", "Sindalan", "Telabastagan",
] as const;

export const CATEGORIES = [
  { slug: "general-repair", name: "General repair" },
  { slug: "car-aircon", name: "Car aircon" },
  { slug: "tires-battery-alignment", name: "Tires, battery and alignment" },
  { slug: "detailing-tint", name: "Detailing and tint" },
  { slug: "parts-accessories", name: "Parts and accessories" },
] as const;

export const PRICE_SERVICES = [
  { slug: "change-oil-pms", name: "Change oil and PMS" },
  { slug: "aircon-cleaning", name: "Aircon cleaning" },
  { slug: "freon-recharge", name: "Freon recharge" },
  { slug: "brake-repair", name: "Brake repair" },
  { slug: "alignment-balancing", name: "Wheel alignment and balancing" },
  { slug: "battery-replacement", name: "Battery replacement" },
  { slug: "window-tint", name: "Window tint" },
  { slug: "detailing", name: "Car wash and detailing" },
] as const;

export const PAYMENT_METHODS = ["cash", "gcash", "maya", "card"] as const;

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
