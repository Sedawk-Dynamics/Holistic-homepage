import { NextResponse } from "next/server";
import { findSellable, formatINR, type CartItem } from "@/lib/shop";
import { MAX_QTY, toRegistration, validateRegistration } from "@/lib/order";
import { createOrder, razorpayKeys } from "@/lib/server/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function newOrderId() {
  const d = new Date();
  const ymd = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `HHPF-${ymd}-${rand}`;
}

/**
 * Step 2 → 3 of checkout: takes the registration form and cart, prices the
 * cart from the catalogue and opens a Razorpay order.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { items?: unknown; customer?: unknown } | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const customer = toRegistration(body.customer);
  const errors = validateRegistration(customer);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check your details.", fields: errors }, { status: 400 });
  }

  // Price every line on the server; only the SKU and quantity come from the browser.
  const lines = new Map<string, CartItem>();
  for (const raw of Array.isArray(body.items) ? body.items : []) {
    const { sku, qty } = (raw ?? {}) as { sku?: unknown; qty?: unknown };
    const item = typeof sku === "string" ? findSellable(sku) : undefined;
    if (!item || !Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > MAX_QTY) {
      return NextResponse.json({ error: "Your cart has changed. Please review it and try again." }, { status: 400 });
    }
    const prev = lines.get(item.sku)?.qty ?? 0;
    lines.set(item.sku, { ...item, qty: Math.min(prev + (qty as number), MAX_QTY) });
  }
  const items = [...lines.values()];
  if (!items.length) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const orderId = newOrderId();
  const keys = razorpayKeys();

  const unavailable = NextResponse.json(
    { error: "Online payment is temporarily unavailable. Please try again in a few minutes." },
    { status: 503 }
  );
  if (!keys) {
    console.error("[checkout] RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set — add them to .env.local / host env vars.");
    return unavailable;
  }

  try {
    const summary = items.map((i) => `${i.name} (${i.variant}) x${i.qty}`).join("; ");
    const rp = await createOrder(total * 100, orderId, {
      hhpf_order: orderId,
      name: customer.name.slice(0, 250),
      phone: customer.phone,
      email: customer.email,
      address: `${customer.address}, ${customer.city}, ${customer.state} - ${customer.pincode}`.slice(0, 250),
      items: summary.slice(0, 250),
      total: formatINR(total),
    });
    const razorpay = { keyId: keys.keyId, orderId: rp.id, amount: rp.amount };
    // The owner email is sent from the browser via Web3Forms (see lib/notify.ts).
    return NextResponse.json({ orderId, items, total, razorpay });
  } catch (err) {
    console.error("[checkout] Razorpay order failed:", err);
    return unavailable;
  }
}
