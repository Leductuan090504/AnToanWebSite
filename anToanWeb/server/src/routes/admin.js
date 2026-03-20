import express from "express";
import {
  getUsers,
  getUserById,
  updateRole,
  removeUser,
  getProducts,
  createProduct,
  updateProduct,
  removeProduct,
  getDashboardStats,
  getAllCarts,
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
} from "../app/controllers/AdminController.js";
import { verifyToken } from "../middlewares/verify.js";
import { checkAdmin } from "../middlewares/checkAdmin.js";

const router = express.Router();

// Tất cả routes admin đều cần verifyToken và checkAdmin
router.use(verifyToken);
router.use(checkAdmin);

// Dashboard
router.get("/dashboard", getDashboardStats);

// User management
router.get("/users", getUsers);
router.get("/users/:userId", getUserById);
router.patch("/users/:userId/role", updateRole);
router.delete("/users/:userId", removeUser);

// Product management
router.get("/products", getProducts);
router.post("/products", createProduct);
router.patch("/products/:productId", updateProduct);
router.delete("/products/:productId", removeProduct);

// Cart management
router.get("/carts", getAllCarts);

// Order management
router.get("/orders", getAllOrdersAdmin);
router.get("/orders/:orderId", getOrderDetailsAdmin);

export default router;

