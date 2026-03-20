import express from "express";

import {
  getCartByUserId,
  addToCart,
  deleteProductInCart,
} from "../app/controllers/CartController.js";
import { verifyToken } from "../middlewares/verify.js";

const router = express.Router();

router.get("/", verifyToken, getCartByUserId);
router.post("/", verifyToken, addToCart);
router.delete("/:productId", verifyToken, deleteProductInCart);

export default router;
