import pool from "../../config/database.js";
import { encrypt, decrypt, encryptFields, decryptFields, hashValue } from "../../config/encryption.js";

// Tạo đơn hàng mới
export const createOrder = async (orderData) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Tạo đơn hàng
    const {
      user_id,
      order_number,
      total_amount,
      shipping_name,
      shipping_phone,
      shipping_email,
      shipping_address,
      shipping_city,
      shipping_postal_code,
      shipping_notes,
      payment_method = "cash_on_delivery",
      bank_name = null,
      bank_account = null,
    } = orderData;

    // Mã hóa thông tin nhạy cảm trước khi lưu vào database
    const encryptedData = encryptFields(
      {
        shipping_name,
        shipping_phone,
        shipping_email,
        shipping_address,
        shipping_city,
        shipping_postal_code: shipping_postal_code || null,
        shipping_notes: shipping_notes || null,
      },
      ['shipping_phone', 'shipping_email', 'shipping_address']
    );

    // Hash bank/account (one-way) before saving
    const bank_name_hashed = hashValue(bank_name);
    const bank_account_hashed = hashValue(bank_account);

    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        user_id, order_number, total_amount, status,
        shipping_name, shipping_phone, shipping_email,
        shipping_address, shipping_city, shipping_postal_code, shipping_notes,
        payment_method, payment_status, bank_name_hashed, bank_account_hashed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        order_number,
        total_amount,
        'pending',
        encryptedData.shipping_name, // Tên không cần mã hóa
        encryptedData.shipping_phone, // Đã mã hóa
        encryptedData.shipping_email, // Đã mã hóa
        encryptedData.shipping_address, // Đã mã hóa
        encryptedData.shipping_city, // Thành phố không cần mã hóa
        encryptedData.shipping_postal_code,
        encryptedData.shipping_notes,
        payment_method,
        'paid',
        bank_name_hashed,
        bank_account_hashed,
      ]
    );

    const orderId = orderResult.insertId;

    // 2. Thêm các sản phẩm vào order_items
    const { items } = orderData;
    if (!items || items.length === 0) {
      throw new Error("Order must have at least one item");
    }

    for (const item of items) {
      const { product_id, product_name, product_image, quantity, unit_price } =
        item;
      const subtotal = quantity * unit_price;

      await connection.query(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_image,
          quantity, unit_price, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, product_id, product_name, product_image, quantity, unit_price, subtotal]
      );
    }

    await connection.commit();

    // 3. Lấy lại đơn hàng vừa tạo với chi tiết
    const order = await getOrderById(orderId);
    return order;
  } catch (error) {
    await connection.rollback();
    console.error("❌ Error creating order:", error);
    throw error;
  } finally {
    connection.release();
  }
};

// Lấy đơn hàng theo ID
export const getOrderById = async (orderId) => {
  try {
    // Lấy thông tin đơn hàng
    const [orders] = await pool.query(
      `SELECT o.*, 
       u.email AS user_email,
       CONCAT(u.first_name, ' ', u.last_name) AS user_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
    );

    if (orders.length === 0) {
      return null;
    }

    const order = orders[0];

    // Giải mã thông tin nhạy cảm khi đọc từ database
    const decryptedOrder = decryptFields(
      order,
      ['shipping_phone', 'shipping_email', 'shipping_address']
    );

    // Lấy chi tiết sản phẩm trong đơn hàng
    const [items] = await pool.query(
      `SELECT oi.*, p.name AS current_product_name, p.image AS current_product_image
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?
       ORDER BY oi.id`,
      [orderId]
    );

    return {
      ...decryptedOrder,
      items: items,
    };
  } catch (error) {
    console.error("❌ Error getting order by ID:", error);
    throw error;
  }
};

// Lấy tất cả đơn hàng của một user
export const getOrdersByUserId = async (userId) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, 
       COUNT(oi.id) AS total_items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [userId]
    );

    // Giải mã thông tin nhạy cảm cho mỗi đơn hàng
    return orders.map(order => 
      decryptFields(order, ['shipping_phone', 'shipping_email', 'shipping_address'])
    );
  } catch (error) {
    console.error("❌ Error getting orders by user ID:", error);
    throw error;
  }
};

// Lấy tất cả đơn hàng (cho admin)
export const getAllOrders = async (limit = 100, offset = 0) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, 
       u.email AS user_email,
       CONCAT(u.first_name, ' ', u.last_name) AS user_name,
       COUNT(oi.id) AS total_items
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Lấy tổng số đơn hàng
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM orders`
    );
    const total = countResult[0].total;

    // Giải mã thông tin nhạy cảm cho mỗi đơn hàng
    // Lưu ý: không trả về `shipping_phone` cho admin (chỉ user được xem số điện thoại)
    const decryptedOrders = orders.map(order => {
      const d = decryptFields(order, ['shipping_email', 'shipping_address']);
      // Không để lộ số điện thoại cho admin
      if (d.hasOwnProperty('shipping_phone')) d.shipping_phone = null;
      return d;
    });

    return {
      orders: decryptedOrders,
      total,
      limit,
      offset,
    };
  } catch (error) {
    console.error("❌ Error getting all orders:", error);
    throw error;
  }
};

// Cập nhật trạng thái đơn hàng
export const updateOrderStatus = async (orderId, status) => {
  try {
    const validStatuses = ["pending", "processing", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    }

    const [result] = await pool.query(
      `UPDATE orders SET status = ? WHERE id = ?`,
      [status, orderId]
    );

    if (result.affectedRows === 0) {
      throw new Error("Order not found");
    }

    // getOrderById sẽ tự động decrypt, không cần decrypt lại
    return await getOrderById(orderId);
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    throw error;
  }
};

// Xóa sản phẩm khỏi giỏ hàng sau khi đặt hàng thành công
export const clearUserCart = async (userId) => {
  try {
    const [result] = await pool.query(
      `DELETE FROM carts WHERE userId = ?`,
      [userId]
    );
    return result.affectedRows;
  } catch (error) {
    console.error("❌ Error clearing user cart:", error);
    throw error;
  }
};

// Tạo mã đơn hàng tự động
export const generateOrderNumber = async () => {
  try {
    const [result] = await pool.query(
      `SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURDATE()`
    );
    const todayCount = result[0].count || 0;
    const orderNumber = `ORD${new Date().toISOString().slice(0, 10).replace(/-/g, "")}${String(todayCount + 1).padStart(6, "0")}`;
    return orderNumber;
  } catch (error) {
    console.error("❌ Error generating order number:", error);
    throw error;
  }
};

