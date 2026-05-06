import { Router } from "express";
import { requireAuth } from "../lib/authMiddleware";
import { placeOrder, verifyPayment, userOrders } from "../controllers/orderController";

const orderRouter = Router();

orderRouter.post("/place", requireAuth, placeOrder);
orderRouter.post("/verify", requireAuth, verifyPayment);
orderRouter.post("/userorders", requireAuth, userOrders);

export default orderRouter;
