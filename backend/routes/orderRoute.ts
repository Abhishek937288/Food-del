import { Router } from "express";
import { requireAuth } from "../lib/authMiddleware";
import { placeOrder, verifyPayment, userOrders, retryPayment, cancelOrder } from "../controllers/orderController";

const orderRouter = Router();

orderRouter.post("/place", requireAuth, placeOrder);
orderRouter.post("/verify", requireAuth, verifyPayment);
orderRouter.post("/userorders", requireAuth, userOrders);
orderRouter.post("/retry", requireAuth, retryPayment);
orderRouter.post("/cancel", requireAuth, cancelOrder);

export default orderRouter;
