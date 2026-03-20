import {
  createOrder,
  getOrderById,
  getOrdersByUserId,
  getAllOrders,
  updateOrderStatus,
  clearUserCart,
  generateOrderNumber,
} from "../models/OrderModel.js";
import { getCartByUserIdModel } from "../models/CartModel.js";

// Tạo đơn hàng mới - An toàn với validation và security
export const createOrderController = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy từ JWT token

    // 1️⃣ Validation: Kiểm tra thông tin giao hàng
    const {
      shipping_name,
      shipping_phone,
      shipping_email,
      shipping_address,
      shipping_city,
      shipping_postal_code,
      shipping_notes,
      payment_method = "cash_on_delivery",
      bank_name,
      bank_account,
    } = req.body;

    // Validate các trường bắt buộc
    if (
      !shipping_name ||
      !shipping_phone ||
      !shipping_email ||
      !shipping_address ||
      !shipping_city
    ) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin giao hàng",
      });
    }

    // 2️⃣ Sanitization: Validate và sanitize input
    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(shipping_email)) {
      return res.status(400).json({
        success: false,
        message: "Email không hợp lệ",
      });
    }

    // Validate phone (chỉ cho phép số, khoảng trắng, +, -, ()
    const phonePattern = /^[0-9\s\+\-\(\)]+$/;
    if (!phonePattern.test(shipping_phone) || shipping_phone.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Số điện thoại không hợp lệ",
      });
    }

    // Giới hạn độ dài để tránh DoS
    if (shipping_name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Tên người nhận quá dài (tối đa 100 ký tự)",
      });
    }

    if (shipping_address.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Địa chỉ quá dài (tối đa 500 ký tự)",
      });
    }

    // 3️⃣ Lấy giỏ hàng của user
    const cart = await getCartByUserIdModel(userId);
    if (!cart || cart.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Giỏ hàng trống, không thể đặt hàng",
      });
    }

    // 4️⃣ Tính tổng tiền và chuẩn bị items
    let totalAmount = 0;
    const items = cart.map((item) => {
      const subtotal = Number(item.new_price) * item.quantity;
      totalAmount += subtotal;

      return {
        product_id: item.id,
        product_name: item.name,
        product_image: item.image,
        quantity: item.quantity,
        unit_price: Number(item.new_price),
      };
    });

    // 5️⃣ Tạo mã đơn hàng
    const orderNumber = await generateOrderNumber();

    // 6️⃣ Tạo đơn hàng
    // Yêu cầu nhập thông tin ngân hàng và số tài khoản (bắt buộc theo yêu cầu)
    if (!bank_name || !bank_account) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên ngân hàng và số tài khoản",
      });
    }

    // Validate đơn giản cho số tài khoản (chỉ chứa số và ký tự -/_)
    const accountPattern = /^[0-9\-_/\\s]+$/;
    if (!accountPattern.test(bank_account) || bank_account.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Số tài khoản không hợp lệ",
      });
    }
    const orderData = {
      user_id: userId,
      order_number: orderNumber,
      total_amount: totalAmount,
      shipping_name: shipping_name.trim(),
      shipping_phone: shipping_phone.trim(),
      shipping_email: shipping_email.trim().toLowerCase(),
      shipping_address: shipping_address.trim(),
      shipping_city: shipping_city.trim(),
      shipping_postal_code: shipping_postal_code?.trim() || null,
      shipping_notes: shipping_notes?.trim() || null,
      payment_method: payment_method,
      bank_name: bank_name?.trim() || null,
      bank_account: bank_account?.trim() || null,
      items: items,
    };

    const order = await createOrder(orderData);

    // 7️⃣ Xóa giỏ hàng sau khi đặt hàng thành công
    await clearUserCart(userId);

    // 8️⃣ Trả về kết quả
    return res.status(201).json({
      success: true,
      message: "Đặt hàng thành công!",
      data: order,
    });
  } catch (error) {
    console.error("❌ Error creating order:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi đặt hàng",
    });
  }
};

// Lấy đơn hàng theo ID
export const getOrderByIdController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Đơn hàng không tồn tại",
      });
    }

    // Chỉ cho phép user xem đơn hàng của chính họ
    // Admin có thể xem tất cả thông qua route riêng
    if (order.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xem đơn hàng này",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("❌ Error getting order by ID:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi lấy thông tin đơn hàng",
    });
  }
};

// Lấy tất cả đơn hàng của user
export const getMyOrdersController = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await getOrdersByUserId(userId);

    return res.status(200).json({
      success: true,
      data: orders,
      count: orders.length,
    });
  } catch (error) {
    console.error("❌ Error getting user orders:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi lấy danh sách đơn hàng",
    });
  }
};

// Lấy tất cả đơn hàng (Admin only)
export const getAllOrdersController = async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const parsedLimit = parseInt(limit, 10);
    const parsedOffset = parseInt(offset, 10);

    if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 1000) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 1000",
      });
    }

    if (isNaN(parsedOffset) || parsedOffset < 0) {
      return res.status(400).json({
        success: false,
        message: "Offset must be >= 0",
      });
    }

    const result = await getAllOrders(parsedLimit, parsedOffset);

    return res.status(200).json({
      success: true,
      data: result.orders,
      pagination: {
        total: result.total,
        limit: result.limit,
        offset: result.offset,
        hasMore: result.offset + result.orders.length < result.total,
      },
    });
  } catch (error) {
    console.error("❌ Error getting all orders:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi lấy danh sách đơn hàng",
    });
  }
};

// Cập nhật trạng thái đơn hàng (Admin only)
export const updateOrderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const order = await updateOrderStatus(orderId, status);

    return res.status(200).json({
      success: true,
      message: "Cập nhật trạng thái đơn hàng thành công",
      data: order,
    });
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi cập nhật trạng thái",
    });
  }
};

