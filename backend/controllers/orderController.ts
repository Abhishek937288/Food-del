import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { stripe, isCheckoutPaid } from "../lib/stripe";
import { MIN_ORDER_TOTAL, minOrderMessage } from "../lib/orderRules";
import type Stripe from "stripe";

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

type PlaceOrderBody = {
  address?: unknown;
  items?: Array<{
    id?: string;
    name?: string;
    price?: number;
    quantity?: number;
  }>;
  amount?: number;
  promoCode?: string;
};

export const placeOrder = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    console.log("=== PLACE ORDER REQUEST ===");
    console.log("userId from session:", userId);
    console.log(
      "req.headers.cookie:",
      req.headers.cookie ? "present" : "missing",
    );
    console.log("req.body:", req.body);

    if (!userId) {
      console.error("No userId found in session");
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const body = req.body as PlaceOrderBody;
    const items = Array.isArray(body.items) ? body.items : [];
    const promoCode =
      typeof body.promoCode === "string" ? body.promoCode.trim() : "";

    console.log("Items count:", items.length);
    console.log("Promo code:", promoCode);

    if (items.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Order items are required" });
    }

    // Server-side amount calculation (never trust client amount)
    const dbItems = await prisma.foodItem.findMany({
      where: { id: { in: items.map((i) => i.id).filter(Boolean) as string[] } },
      select: { id: true, name: true, price: true },
    });

    const itemMap = new Map(dbItems.map((i) => [i.id, i]));

    let subtotal = 0;
    const normalizedItems = items
      .map((i) => {
        const id = typeof i.id === "string" ? i.id : "";
        const quantity = Number(i.quantity || 0);
        const safeQty =
          Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0;
        const db = itemMap.get(id);
        if (!db || safeQty <= 0) return null;
        subtotal += db.price * safeQty;
        return {
          foodItemId: db.id,
          name: db.name,
          unitPrice: db.price,
          quantity: safeQty,
        };
      })
      .filter(Boolean) as Array<{
      foodItemId: string;
      name: string;
      unitPrice: number;
      quantity: number;
    }>;

    if (normalizedItems.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid items" });
    }

    const deliveryFee = subtotal === 0 ? 0 : 2;
    const total = subtotal + deliveryFee;

    if (total < MIN_ORDER_TOTAL) {
      return res.status(400).json({ success: false, message: minOrderMessage });
    }

    console.log(
      "placeOrder: userId:",
      userId,
      "subtotal:",
      subtotal,
      "total:",
      total,
      "items:",
      normalizedItems.length,
    );

    const order = await prisma.order.create({
      data: {
        userId,
        subtotal,
        deliveryFee,
        total,
        status: "PENDING",
        items: {
          create: normalizedItems.map((i) => ({
            foodItemId: i.foodItemId,
            name: i.name,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
            lineTotal: i.unitPrice * i.quantity,
          })),
        },
      },
    });

    // Optional: promo code handled via Stripe Promotion Codes in dashboard
    // If a promoCode string is provided, we try to map it to an active promotion code.
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (promoCode) {
      const promotionCodes = await stripe.promotionCodes.list({
        code: promoCode,
        active: true,
        limit: 1,
      });
      const promo = promotionCodes.data[0];
      if (promo?.coupon?.id) {
        discounts = [{ coupon: promo.coupon.id }];
      }
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "Food order",
            },
            unit_amount: total * 100, // paise
          },
          quantity: 1,
        },
      ],
      // If you want customers to enter promotion codes directly in Stripe UI:
      allow_promotion_codes: true,
      success_url: `${frontendUrl}/verify?success=true&orderId=${encodeURIComponent(order.id)}`,
      cancel_url: `${frontendUrl}/verify?success=false&orderId=${encodeURIComponent(order.id)}`,
      metadata: {
        orderId: order.id,
        userId,
      },
    };

    if (discounts) {
      sessionParams.discounts = discounts;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    console.log("Stripe session created:", session.id);

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeCheckoutSessionId: session.id },
    });

    console.log("Order updated with session ID");
    console.log("Session URL:", session.url);

    return res.json({
      success: true,
      session_url: session.url,
    });
  } catch (error) {
    console.error("=== PLACE ORDER ERROR ===");
    console.error(
      "Error type:",
      error instanceof Error ? error.constructor.name : typeof error,
    );
    console.error(
      "Error message:",
      error instanceof Error ? error.message : error,
    );
    console.error("Full error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create checkout session",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

type VerifyBody = {
  orderId?: string;
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const body = req.body as VerifyBody;
    const orderId = typeof body.orderId === "string" ? body.orderId : "";

    if (!orderId) {
      return res
        .status(400)
        .json({ success: false, message: "orderId is required" });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.userId !== userId) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    // If webhook already updated the status, keep it.
    if (order.status === "PAID") {
      return res.json({ success: true, order });
    }

    // The webhook may be late or fail, so ask Stripe directly. Never trust the
    // success flag in the redirect URL: the customer can edit it.
    const session = order.stripeCheckoutSessionId
      ? await stripe.checkout.sessions.retrieve(order.stripeCheckoutSessionId)
      : null;

    if (!session || !isCheckoutPaid(session, order.id)) {
      return res.json({
        success: false,
        message: "Payment was not completed. Please try again.",
        order,
      });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: "PAID" },
      include: { items: true },
    });

    return res.json({ success: true, order: updated });
  } catch (error) {
    console.error("Verify payment failed:", error);
    return res
      .status(500)
      .json({ success: false, message: "Payment verification failed" });
  }
};

export const userOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      success: true,
      data: orders.map((order) => ({
        id: order.id,
        amount: order.total,
        total: order.total,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        status: order.status,
        createdAt: order.createdAt,
        stripeCheckoutSessionId: order.stripeCheckoutSessionId,
        items: order.items.map((it) => ({
          name: it.name,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          lineTotal: it.lineTotal,
        })),
      })),
    });
  } catch (error) {
    console.error("User orders failed:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load orders" });
  }
};

export const retryPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const { orderId } = req.body as { orderId?: string };
    if (!orderId) {
      return res
        .status(400)
        .json({ success: false, message: "orderId is required" });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.userId !== userId) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (order.status !== "PENDING") {
      return res
        .status(400)
        .json({ success: false, message: "Only pending orders can be retried" });
    }

    if (order.total < MIN_ORDER_TOTAL) {
      return res.status(400).json({
        success: false,
        message: `This order is below the ₹${MIN_ORDER_TOTAL} minimum. Please cancel it and place a larger one.`,
      });
    }

    // Create a new Stripe checkout session for the same order
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: "Food order" },
            unit_amount: order.total * 100, // paise
          },
          quantity: 1,
        },
      ],
      allow_promotion_codes: true,
      success_url: `${frontendUrl}/verify?success=true&orderId=${encodeURIComponent(order.id)}`,
      cancel_url: `${frontendUrl}/verify?success=false&orderId=${encodeURIComponent(order.id)}`,
      metadata: { orderId: order.id, userId },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { stripeCheckoutSessionId: session.id },
    });

    return res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.error("Retry payment failed:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to create retry session" });
  }
};

export const cancelOrder = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const { orderId } = req.body as { orderId?: string };
    if (!orderId) {
      return res
        .status(400)
        .json({ success: false, message: "orderId is required" });
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order || order.userId !== userId) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (order.status !== "PENDING") {
      return res
        .status(400)
        .json({ success: false, message: "Only pending orders can be cancelled" });
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });

    return res.json({ success: true, message: "Order cancelled" });
  } catch (error) {
    console.error("Cancel order failed:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to cancel order" });
  }
};
