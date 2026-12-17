"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CONTACT, ROUTES } from "@/lib/site";
import { formatINR, SHOP_ROUTES, type CartItem } from "@/lib/shop";
import {
  EMPTY_REGISTRATION as EMPTY,
  STATES,
  validateRegistration as validate,
  type Registration,
  type RegistrationErrors,
} from "@/lib/order";
import { emailPayment, emailRegistration } from "@/lib/notify";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";

const ORDER_KEY = "hhpf-last-order";
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

type Order = {
  id: string;
  createdAt: string;
  items: CartItem[];
  total: number;
  customer: Registration;
  razorpay: { keyId: string; orderId: string; amount: number };
  paymentId?: string;
};

type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;
function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  scriptPromise ??= new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = RAZORPAY_SCRIPT;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

function saveOrder(order: Order | null) {
  try {
    if (order) window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    else window.sessionStorage.removeItem(ORDER_KEY);
  } catch {
    /* ignore */
  }
}

function Steps({ step }: { step: 1 | 2 | 3 }) {
  const label = ["Cart", "Registration", "Payment"];
  return (
    <ol className="hh-steps">
      {label.map((l, i) => (
        <li key={l} className={i + 1 === step ? "on" : i + 1 < step ? "done" : undefined}>
          {l}
        </li>
      ))}
    </ol>
  );
}

export function Checkout() {
  const { items, total, ready, setQty, clear } = useCart();
  const [form, setForm] = useState<Registration>(EMPTY);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [agreed, setAgreed] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState<"" | "submitting" | "paying" | "verifying">("");
  const [message, setMessage] = useState("");

  // A refresh on the payment step should still offer the payment button.
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(ORDER_KEY);
      const parsed = saved ? (JSON.parse(saved) as Order) : null;
      // Orders saved before online payment existed have no Razorpay order; drop them.
      if (parsed?.razorpay?.orderId) setOrder(parsed);
      else if (parsed) window.sessionStorage.removeItem(ORDER_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const set = (k: keyof Registration) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const pay = useCallback(async (o: Order) => {
    if (!o.razorpay) return;
    setMessage("");
    setBusy("paying");
    if (!(await loadRazorpay()) || !window.Razorpay) {
      setBusy("");
      setMessage("Couldn't load the payment window. Check your connection and try again.");
      return;
    }
    const rzp = new window.Razorpay({
      key: o.razorpay.keyId,
      order_id: o.razorpay.orderId,
      amount: o.razorpay.amount,
      currency: "INR",
      name: "Holistic Healing Pathways Foundation",
      description: `Order ${o.id}`,
      prefill: { name: o.customer.name, email: o.customer.email, contact: o.customer.phone },
      notes: { hhpf_order: o.id },
      theme: { color: "#4a1462" },
      modal: { ondismiss: () => setBusy("") },
      handler: async (resp: RazorpaySuccess) => {
        setBusy("verifying");
        try {
          const res = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error);
          const paid = { ...o, paymentId: data.paymentId as string };
          saveOrder(paid);
          setOrder(paid);
          void emailPayment({ ...paid, paymentId: data.paymentId, razorpayOrderId: data.razorpayOrderId });
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
          setMessage(
            (err instanceof Error && err.message) ||
              `We couldn't confirm your payment. If money was deducted, please call ${CONTACT.phone} with order ${o.id}.`
          );
        } finally {
          setBusy("");
        }
      },
    });
    rzp.on("payment.failed", (r) => {
      setMessage(`Payment failed${r.error?.description ? `: ${r.error.description}` : ""}. You can try again.`);
    });
    rzp.open();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length || !agreed) {
      // Wait for the error state to render before moving focus to it.
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('.hh-form [aria-invalid="true"]')?.focus()
      );
      return;
    }

    setMessage("");
    setBusy("submitting");
    try {
      const res = await fetch("/api/checkout/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: form, items: items.map((i) => ({ sku: i.sku, qty: i.qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setMessage(data.error || "Something went wrong. Please try again.");
        setBusy("");
        return;
      }
      const placed: Order = {
        id: data.orderId,
        createdAt: new Date().toISOString(),
        items: data.items,
        total: data.total,
        customer: { ...form, name: form.name.trim(), email: form.email.trim() },
        razorpay: data.razorpay,
      };
      saveOrder(placed);
      setOrder(placed);
      clear();
      setBusy("");
      // Fire-and-forget: the payment window opens without waiting for the email.
      void emailRegistration(placed);
      window.scrollTo({ top: 0, behavior: "smooth" });
      pay(placed);
    } catch {
      setMessage("Network error. Please check your connection and try again.");
      setBusy("");
    }
  };

  const startOver = () => {
    saveOrder(null);
    setOrder(null);
    setForm(EMPTY);
    setAgreed(false);
    setMessage("");
  };

  /* ---------- step 3: payment ---------- */
  if (order) {
    const first = order.customer.name.split(" ")[0];
    const paid = Boolean(order.paymentId);
    return (
      <div className="hh-checkout">
        <h1>{paid ? "Order confirmed" : "Complete your payment"}</h1>
        <Steps step={3} />
        <div className="hh-card hh-panel hh-paid" aria-live="polite">
          <div className="tick">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          {paid ? (
            <>
              <h2>Payment received — thank you, {first}!</h2>
              <p className="sub">We&apos;ve received {formatINR(order.total)}. Your order number is:</p>
              <div className="hh-order-id">{order.id}</div>
              <p className="hh-pay-note">
                Payment ID: {order.paymentId}
                <br />
                We&apos;ll contact you shortly about delivery. Questions? Call{" "}
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
              </p>
            </>
          ) : (
            <>
              <h2>Thank you, {first}!</h2>
              <p className="sub">Your registration is complete. Your order number is:</p>
              <div className="hh-order-id">{order.id}</div>
              <p>
                Amount payable: <strong>{formatINR(order.total)}</strong>
              </p>

              <div className="hh-pay">
                <button className="hh-btn hh-btn-plum" onClick={() => pay(order)} disabled={!!busy}>
                  {busy === "verifying"
                    ? "Confirming payment…"
                    : busy === "paying"
                      ? "Opening payment…"
                      : `Pay ${formatINR(order.total)} now`}
                </button>
              </div>
              {message && (
                <p className="err" role="alert" style={{ marginTop: 14 }}>
                  {message}
                </p>
              )}
              <p className="hh-pay-note">
                Payments are processed securely by Razorpay (UPI, cards, net banking, wallets). Questions? Call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
              </p>
            </>
          )}
          <p style={{ marginTop: 18 }}>
            <button className="hh-link" onClick={startOver} disabled={busy === "verifying"}>
              Start a new order
            </button>
          </p>
        </div>

        <OrderSummary items={order.items} total={order.total} />
      </div>
    );
  }

  if (!ready) return <div className="hh-checkout" style={{ minHeight: "50vh" }} />;

  if (items.length === 0) {
    return (
      <div className="hh-checkout">
        <h1>Checkout</h1>
        <Steps step={1} />
        <div className="hh-card hh-panel" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
          <h2>Your cart is empty</h2>
          <p className="sub">Add a Healingherbs set, a single remedy or 5 Flower Cream to get started.</p>
          <Link href={SHOP_ROUTES.shop} className="hh-btn hh-btn-plum">
            Browse the shop
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- step 2: registration ---------- */
  const field = (k: keyof Registration, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <div className={`hh-field${full ? " full" : ""}`}>
      <label htmlFor={`f-${k}`}>
        {label} <i>*</i>
      </label>
      <input
        id={`f-${k}`}
        name={k}
        value={form[k]}
        onChange={set(k)}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `e-${k}` : undefined}
        {...props}
      />
      {errors[k] && (
        <span className="err" id={`e-${k}`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <div className="hh-checkout">
      <h1>Registration</h1>
      <Steps step={2} />

      <div className="hh-card hh-panel">
        <h2>Your details</h2>
        <p className="sub">Register once to place your order. We use these details for delivery and to send your invoice.</p>
        <form className="hh-form" onSubmit={submit} noValidate>
          {field("name", "Full name", { autoComplete: "name" }, true)}
          {field("phone", "Mobile number", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "98XXXXXXXX" })}
          {field("email", "Email", { type: "email", autoComplete: "email" })}
          <div className="hh-field full">
            <label htmlFor="f-address">
              Delivery address <i>*</i>
            </label>
            <textarea
              id="f-address"
              name="address"
              value={form.address}
              onChange={set("address")}
              autoComplete="street-address"
              aria-invalid={errors.address ? true : undefined}
              aria-describedby={errors.address ? "e-address" : undefined}
            />
            {errors.address && (
              <span className="err" id="e-address">
                {errors.address}
              </span>
            )}
          </div>
          {field("city", "City", { autoComplete: "address-level2" })}
          <div className="hh-field">
            <label htmlFor="f-state">
              State <i>*</i>
            </label>
            <select
              id="f-state"
              name="state"
              value={form.state}
              onChange={set("state")}
              autoComplete="address-level1"
              aria-invalid={errors.state ? true : undefined}
            >
              <option value="">Select state</option>
              {STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {errors.state && <span className="err">{errors.state}</span>}
          </div>
          {field("pincode", "PIN code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
          <div className="hh-field">
            <label htmlFor="f-notes">Notes (optional)</label>
            <input id="f-notes" name="notes" value={form.notes} onChange={set("notes")} />
          </div>
          <label className="hh-consent">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I agree to the <Link href={ROUTES.terms}>Terms of Service</Link> and{" "}
              <Link href={ROUTES.refund}>Cancellation Policy</Link>.
            </span>
          </label>
          {message && (
            <p className="err full" role="alert">
              {message}
            </p>
          )}
          <button type="submit" className="hh-btn hh-btn-plum" disabled={!agreed || !!busy}>
            {busy === "submitting" ? "Submitting…" : <>Register &amp; continue to payment</>}
          </button>
        </form>
      </div>

      <OrderSummary items={items} total={total} onQty={setQty} />
    </div>
  );
}

function OrderSummary({ items, total, onQty }: { items: CartItem[]; total: number; onQty?: (sku: string, q: number) => void }) {
  return (
    <aside className="hh-card hh-panel hh-summary">
      <h2>Order summary</h2>
      <ul>
        {items.map((item) => (
          <li key={item.sku}>
            <img src={item.image} alt="" />
            <div className="hh-cart-info">
              <b>{item.name}</b>
              <span>{item.variant}</span>
              <div className="hh-cart-row">
                {onQty ? <QtyStepper value={item.qty} onChange={(q) => onQty(item.sku, q)} /> : <span>Qty {item.qty}</span>}
                <strong>{formatINR(item.price * item.qty)}</strong>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="hh-summary-total">
        <span>Total</span>
        <strong>{formatINR(total)}</strong>
      </div>
      {onQty && (
        <Link href={SHOP_ROUTES.shop} className="hh-link">
          + Add more items
        </Link>
      )}
    </aside>
  );
}
