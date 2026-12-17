import { NextResponse } from "next/server";
import { fetchOrder, fetchPayment, verifyPaymentSignature } from "@/lib/server/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Called by the browser after Razorpay Checkout reports a successful payment. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const orderId = typeof body?.razorpay_order_id === "string" ? body.razorpay_order_id : "";
  const paymentId = typeof body?.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const signature = typeof body?.razorpay_signature === "string" ? body.razorpay_signature : "";

  if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json({ ok: false, error: "Payment could not be verified." }, { status: 400 });
  }

  try {
    // The signature proves Razorpay issued these IDs; confirm the money actually moved.
    const [payment, order] = await Promise.all([fetchPayment(paymentId), fetchOrder(orderId)]);
    const paid =
      payment.order_id === order.id &&
      payment.amount === order.amount &&
      (payment.status === "captured" || payment.status === "authorized");
    if (!paid) {
      return NextResponse.json({ ok: false, error: "Payment is not complete yet." }, { status: 402 });
    }

    return NextResponse.json({ ok: true, paymentId: payment.id, razorpayOrderId: order.id });
  } catch (err) {
    console.error("[checkout] verify failed:", err);
    return NextResponse.json(
      { ok: false, error: "We couldn't confirm the payment just now. If money was deducted, it's safe — we'll contact you." },
      { status: 502 }
    );
  }
}
