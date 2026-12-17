import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal Razorpay client over its REST API. Server-only: it reads the secret
 * key, so never import this from a "use client" file.
 *
 * Env: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (Dashboard → Account & Settings → API Keys).
 */

const API = "https://api.razorpay.com/v1";

export function razorpayKeys() {
  // key_id / key_secret: the names first used in the Vercel project; still accepted.
  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.key_id)?.trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || process.env.key_secret)?.trim();
  return keyId && keySecret ? { keyId, keySecret } : null;
}

async function call<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const keys = razorpayKeys();
  if (!keys) throw new Error("Razorpay keys are not configured");
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { error?: { description?: string } }).error?.description ?? res.statusText;
    throw new Error(`Razorpay ${path} failed (${res.status}): ${msg}`);
  }
  return data as T;
}

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  notes: Record<string, string>;
};

export type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method: string;
};

/** amountPaise is in paise (₹1 = 100). Notes: at most 15 keys, 256 chars each. */
export function createOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  return call<RazorpayOrder>("/orders", {
    method: "POST",
    body: { amount: amountPaise, currency: "INR", receipt, notes },
  });
}

export const fetchOrder = (id: string) => call<RazorpayOrder>(`/orders/${encodeURIComponent(id)}`);
export const fetchPayment = (id: string) => call<RazorpayPayment>(`/payments/${encodeURIComponent(id)}`);

/** Checks the signature Razorpay Checkout hands back after a payment. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const keys = razorpayKeys();
  if (!keys) return false;
  const expected = createHmac("sha256", keys.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
