import { formatINR, type CartItem } from "./shop";
import type { Registration } from "./order";

/**
 * Order emails go to the owner through Web3Forms (https://web3forms.com). The
 * access key is public by design — it is the same one embedded in the site's
 * HTML forms — and the free plan only accepts submissions from the browser,
 * so these calls run client-side. The inbox is whatever the key is set up for.
 */
export const WEB3FORMS_ACCESS_KEY = "b62d9a40-4975-4d6d-a238-05e4875863b5";
const ENDPOINT = "https://api.web3forms.com/submit";

/** Sends one email to the owner. Never throws: a failed email must not block payment. */
async function send(subject: string, replyTo: Registration, fields: Record<string, string>) {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject,
        from_name: "HHPF Shop",
        // Web3Forms uses these two as the reply-to.
        name: replyTo.name,
        email: replyTo.email,
        ...fields,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) console.error("[web3forms]", subject, data.message ?? res.status);
    return Boolean(data.success);
  } catch (err) {
    console.error("[web3forms]", subject, err);
    return false;
  }
}

const itemLines = (items: CartItem[]) =>
  items.map((i) => `• ${i.name} (${i.variant}) × ${i.qty} = ${formatINR(i.price * i.qty)}`).join("\n");

export function emailRegistration(o: {
  id: string;
  items: CartItem[];
  total: number;
  customer: Registration;
}) {
  const c = o.customer;
  return send(`New order ${o.id} — ${c.name} — ${formatINR(o.total)} (awaiting payment)`, c, {
    "Order": o.id,
    "Status": "Registered — customer sent to Razorpay. A 'Payment received' email follows if payment succeeds.",
    "Total": formatINR(o.total),
    "Items": itemLines(o.items),
    "Phone": c.phone,
    "Address": `${c.address}, ${c.city}, ${c.state} - ${c.pincode}`,
    "Notes": c.notes || "—",
    message: `New registration for order ${o.id}.`,
  });
}

export function emailPayment(o: {
  id: string;
  items: CartItem[];
  total: number;
  customer: Registration;
  paymentId: string;
  razorpayOrderId: string;
}) {
  const c = o.customer;
  return send(`Payment received — ${o.id} — ${formatINR(o.total)}`, c, {
    "Order": o.id,
    "Amount": formatINR(o.total),
    "Razorpay payment ID": o.paymentId,
    "Razorpay order ID": o.razorpayOrderId,
    "Items": itemLines(o.items),
    "Phone": c.phone,
    "Address": `${c.address}, ${c.city}, ${c.state} - ${c.pincode}`,
    message: `Payment verified by the server for order ${o.id}. Please confirm in the Razorpay dashboard before dispatch.`,
  });
}
