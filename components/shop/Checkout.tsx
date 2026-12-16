"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT, ROUTES } from "@/lib/site";
import { formatINR, PAYMENT_LINK, SHOP_ROUTES, type CartItem } from "@/lib/shop";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";

const ORDER_KEY = "hhpf-last-order";

type Registration = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
};

type Order = {
  id: string;
  createdAt: string;
  items: CartItem[];
  total: number;
  customer: Registration;
};

const EMPTY: Registration = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

function validate(r: Registration): Partial<Record<keyof Registration, string>> {
  const e: Partial<Record<keyof Registration, string>> = {};
  if (r.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(r.phone.replace(/[\s-]/g, "")))
    e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim())) e.email = "Enter a valid email address.";
  if (r.address.trim().length < 6) e.address = "Please enter your delivery address.";
  if (!r.city.trim()) e.city = "Please enter your city.";
  if (!r.state) e.state = "Please choose your state.";
  if (!/^\d{6}$/.test(r.pincode.trim())) e.pincode = "PIN code must be 6 digits.";
  return e;
}

function newOrderId() {
  const d = new Date();
  const ymd = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `HHPF-${ymd}-${rand}`;
}

function whatsappMessage(order: Order) {
  const c = order.customer;
  const lines = [
    `New order ${order.id}`,
    "",
    ...order.items.map((i) => `• ${i.name} (${i.variant}) × ${i.qty} = ${formatINR(i.price * i.qty)}`),
    `Total: ${formatINR(order.total)}`,
    "",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Email: ${c.email}`,
    `Address: ${c.address}, ${c.city}, ${c.state} - ${c.pincode}`,
    c.notes ? `Notes: ${c.notes}` : "",
  ].filter((l, idx, arr) => l !== "" || arr[idx - 1] !== "");
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(lines.join("\n"))}`;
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
  const [errors, setErrors] = useState<Partial<Record<keyof Registration, string>>>({});
  const [agreed, setAgreed] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  // A refresh on the payment step should still show the payment link.
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(ORDER_KEY);
      if (saved) setOrder(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, []);

  const set = (k: keyof Registration) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length || !agreed) {
      // Wait for the error state to render before moving focus to it.
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('.hh-form [aria-invalid="true"]')?.focus()
      );
      return;
    }
    const placed: Order = {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      items,
      total,
      customer: { ...form, name: form.name.trim(), email: form.email.trim() },
    };
    try {
      window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(placed));
    } catch {
      /* ignore */
    }
    setOrder(placed);
    clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startOver = () => {
    try {
      window.sessionStorage.removeItem(ORDER_KEY);
    } catch {
      /* ignore */
    }
    setOrder(null);
    setForm(EMPTY);
    setAgreed(false);
  };

  /* ---------- step 3: payment ---------- */
  if (order) {
    const wa = whatsappMessage(order);
    return (
      <div className="hh-checkout">
        <h1>Complete your payment</h1>
        <Steps step={3} />
        <div className="hh-card hh-panel hh-paid" aria-live="polite">
          <div className="tick">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h2>Thank you, {order.customer.name.split(" ")[0]}!</h2>
          <p className="sub">Your registration is complete. Your order number is:</p>
          <div className="hh-order-id">{order.id}</div>
          <p>
            Amount payable: <strong>{formatINR(order.total)}</strong>
          </p>

          <div className="hh-pay">
            {PAYMENT_LINK ? (
              <>
                <a href={PAYMENT_LINK} target="_blank" rel="noopener noreferrer" className="hh-btn hh-btn-plum">
                  Pay {formatINR(order.total)} now
                </a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="hh-btn hh-btn-gold">
                  Send order details on WhatsApp
                </a>
              </>
            ) : (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="hh-btn hh-btn-plum">
                Get payment link on WhatsApp
              </a>
            )}
          </div>
          <p className="hh-pay-note">
            {PAYMENT_LINK
              ? `Please mention ${order.id} in the payment note. `
              : "Tap above to send us your order — we'll reply with your secure payment link. "}
            Questions? Call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
          </p>
          <p style={{ marginTop: 18 }}>
            <button className="hh-link" onClick={startOver}>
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
          <button type="submit" className="hh-btn hh-btn-plum" disabled={!agreed}>
            Register &amp; continue to payment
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
