import type { Request, Response } from "express";
import { stripe } from "../lib/stripe";
import { prisma } from "../lib/prisma";

export const stripeWebhook = async (req: Request, res: Response) => {
  console.log("Stripe webhook request received:", req.originalUrl);

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET not configured");
    return res.status(500).send("STRIPE_WEBHOOK_SECRET not configured");
  }

  const signature = req.headers["stripe-signature"];
  if (!signature || Array.isArray(signature)) {
    console.error("Missing stripe-signature header");
    return res.status(400).send("Missing stripe-signature header");
  }

  let event: any;
  try {
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === "string"
        ? Buffer.from(req.body, "utf8")
        : Buffer.from(JSON.stringify(req.body), "utf8");

    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return res
      .status(400)
      .send(`Webhook signature verification failed: ${err}`);
  }

  try {
    const eventType = event?.type as string | undefined;
    console.log("Stripe webhook received:", eventType);

    const isSessionEvent =
      eventType === "checkout.session.completed" ||
      eventType === "checkout.session.async_payment_succeeded";

    if (!isSessionEvent) {
      return res.json({ received: true });
    }

    const session = event.data.object as {
      id: string;
      payment_status?: string;
      metadata?: { orderId?: string };
    };

    const orderId = session?.metadata?.orderId;
    console.log(
      "Stripe session id:",
      session?.id,
      "payment_status:",
      session?.payment_status,
      "orderId:",
      orderId,
    );

    if (!orderId) {
      // Nothing to update, but don't make Stripe retry endlessly
      console.warn("No orderId in webhook metadata");
      return res.json({ received: true });
    }

    const paymentStatus =
      session.payment_status ??
      (eventType === "checkout.session.completed" ? "paid" : "unpaid");
    const nextStatus =
      paymentStatus === "paid" || paymentStatus === "no_payment_required"
        ? "PAID"
        : "PENDING";

    console.log(
      "Updating order",
      orderId,
      "to status",
      nextStatus,
      "(payment_status=",
      paymentStatus,
      ")",
    );

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        stripeCheckoutSessionId: session.id,
      },
    });

    console.log("Order", orderId, "updated successfully");
    return res.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handler error:", error);
    return res.status(500).json({ received: false, error: error });
  }
};
