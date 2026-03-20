import express from "express";
import {
  createOrderController,
  getOrderByIdController,
  getMyOrdersController,
  getAllOrdersController,
  updateOrderStatusController,
} from "../app/controllers/OrderController.js";
import { verifyToken } from "../middlewares/verify.js";
import { checkAdmin } from "../middlewares/checkAdmin.js";

const router = express.Router();

// User routes - yêu cầu authentication
router.post("/", verifyToken, createOrderController); // Tạo đơn hàng mới
router.get("/my-orders", verifyToken, getMyOrdersController); // Lấy đơn hàng của user
router.get("/:orderId", verifyToken, getOrderByIdController); // Lấy chi tiết đơn hàng

// Admin routes - yêu cầu admin
router.get("/", verifyToken, checkAdmin, getAllOrdersController); // Lấy tất cả đơn hàng (admin)
router.patch("/:orderId/status", verifyToken, checkAdmin, updateOrderStatusController); // Cập nhật trạng thái (admin)

export default router;

