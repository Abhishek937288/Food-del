import { Router } from "express";
import { getCatalog } from "../controllers/catalogController";

const catalogRouter = Router();

catalogRouter.get("", getCatalog);
catalogRouter.get("/", getCatalog);

export default catalogRouter;
