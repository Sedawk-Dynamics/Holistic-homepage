/**
 * Checkout data shared by the browser and the server, so both validate a
 * registration the same way.
 */

export type Registration = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
};

export type RegistrationErrors = Partial<Record<keyof Registration, string>>;

export const EMPTY_REGISTRATION: Registration = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const LIMITS: Record<keyof Registration, number> = {
  name: 100,
  phone: 20,
  email: 200,
  address: 500,
  city: 100,
  state: 60,
  pincode: 6,
  notes: 500,
};

export function validateRegistration(r: Registration): RegistrationErrors {
  const e: RegistrationErrors = {};
  if (r.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(r.phone.replace(/[\s-]/g, "")))
    e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim())) e.email = "Enter a valid email address.";
  if (r.address.trim().length < 6) e.address = "Please enter your delivery address.";
  if (!r.city.trim()) e.city = "Please enter your city.";
  if (!STATES.includes(r.state)) e.state = "Please choose your state.";
  if (!/^\d{6}$/.test(r.pincode.trim())) e.pincode = "PIN code must be 6 digits.";
  for (const k of Object.keys(LIMITS) as (keyof Registration)[]) {
    if (!e[k] && r[k].length > LIMITS[k]) e[k] = "This is too long.";
  }
  return e;
}

/** Coerces an untrusted JSON body into a trimmed Registration. */
export function toRegistration(input: unknown): Registration {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...EMPTY_REGISTRATION };
  for (const k of Object.keys(out) as (keyof Registration)[]) {
    out[k] = typeof src[k] === "string" ? (src[k] as string).trim() : "";
  }
  return out;
}

/** Most of any one line a single order may carry. */
export const MAX_QTY = 50;
