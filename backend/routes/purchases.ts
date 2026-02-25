import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  purchaseCourse,
  getUserPurchases,
} from "../controllers/purchaseController";

const router = Router();

router.post("/purchases", authMiddleware, purchaseCourse);
router.get("/users/:id/purchases", authMiddleware, getUserPurchases);

export default router;
