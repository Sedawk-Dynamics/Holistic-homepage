import { CREAM, ESSENCES, SET_DESCRIPTION, SET_SOURCE, type ScrapedProduct } from "./healingherbs-data";

export { CREAM, ESSENCES, SET_DESCRIPTION, SET_SOURCE };
export type { ScrapedProduct };

export const SHOP_ROUTES = {
  shop: "/shop",
  checkout: "/checkout",
  product: (slug: string) => `/shop/${slug}`,
} as const;

/** HHPF selling prices in rupees, as printed on the Healingherbs price poster. */
export const PRICES = {
  set10: 29990,
  set30: 51990,
  single10: 1250,
  single30: 1950,
  cream30: 2999,
} as const;

/**
 * Where the "Pay now" button sends a customer once they have registered.
 * Paste a Razorpay / PayU / Instamojo payment page or UPI link here. While it
 * is empty, checkout asks the customer to send the order on WhatsApp and the
 * team replies with a payment link instead.
 */
export const PAYMENT_LINK = "";

export type Size = "10ml" | "30ml";

/** Everything the cart needs to render a line without looking anything up. */
export type CartItem = {
  sku: string;
  name: string;
  variant: string;
  price: number;
  image: string;
  qty: number;
};

export type Sellable = Omit<CartItem, "qty">;

export const SET_IMAGES = {
  "10ml": "/images/healingherbs/set-10ml.png",
  "30ml": "/images/healingherbs/set-30ml.png",
} as const;

export const SETS: Record<Size, Sellable> = {
  "10ml": {
    sku: "set-10ml",
    name: "Healingherbs Bach Flower Essences Set",
    variant: "10 ml set · 40 bottles",
    price: PRICES.set10,
    image: SET_IMAGES["10ml"],
  },
  "30ml": {
    sku: "set-30ml",
    name: "Healingherbs Bach Flower Essences Set",
    variant: "30 ml set · 40 bottles",
    price: PRICES.set30,
    image: SET_IMAGES["30ml"],
  },
};

/**
 * Healingherbs' own 30 g product shot cuts the tube off at the shoulder, so the
 * complete tube is isolated from their group photo (wp-content/uploads/2019/07/1_cream.jpg).
 */
export const CREAM_IMAGE = "/images/healingherbs/5-flower-cream-30g-full.jpg";

export const CREAM_ITEM: Sellable = {
  sku: "cream-30g",
  name: "5 Flower Cream",
  variant: "30 g tube",
  price: PRICES.cream30,
  image: CREAM_IMAGE,
};

/** Bottles in each set: 38 essences + 2 × 5 Flower. */
export const SET_BOTTLES = 40;

/** What the same 40 bottles would cost bought one by one, and the saving. */
export const SET_VALUE = {
  "10ml": { single: SET_BOTTLES * PRICES.single10, save: SET_BOTTLES * PRICES.single10 - PRICES.set10 },
  "30ml": { single: SET_BOTTLES * PRICES.single30, save: SET_BOTTLES * PRICES.single30 - PRICES.set30 },
} as const;

/** Popular single remedies shown in the product slider after the combos and cream. */
export const FEATURED_ESSENCES = [
  "5-flower-essence",
  "rock-rose",
  "mimulus",
  "white-chestnut",
  "walnut",
  "larch",
  "impatiens",
  "olive",
];

export function essenceItem(essence: ScrapedProduct, size: Size): Sellable {
  return {
    sku: `${essence.slug}-${size}`,
    name: essence.name,
    variant: size === "10ml" ? "10 ml dropper bottle" : "30 ml dropper bottle",
    price: size === "10ml" ? PRICES.single10 : PRICES.single30,
    image: essence.image,
  };
}

export const findEssence = (slug: string) => ESSENCES.find((e) => e.slug === slug);

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
/** ₹29,990 — Indian digit grouping, no paise. */
export const formatINR = (amount: number) => `₹${inr.format(amount)}`;
