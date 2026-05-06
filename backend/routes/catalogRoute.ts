import { Router } from "express";
import { getCatalog, addDish, updateDish, deleteDish } from "../controllers/catalogController";
import { isAdmin } from "../middleware/adminMiddleware";

const catalogRouter = Router();

catalogRouter.get("", getCatalog);
catalogRouter.get("/", getCatalog);

catalogRouter.post("/", isAdmin, addDish);
catalogRouter.put("/:id", isAdmin, updateDish);
catalogRouter.delete("/:id", isAdmin, deleteDish);

export default catalogRouter;
