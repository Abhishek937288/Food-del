import { Router } from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
} from "../controllers/cartController";
import { requireAuth } from "../lib/authMiddleware";

const cartRouter = Router();

cartRouter.post("/add", requireAuth, addToCart);
cartRouter.post("/remove", requireAuth, removeFromCart);
cartRouter.get("", requireAuth, getCart);
cartRouter.get("/", requireAuth, getCart);

export default cartRouter;
