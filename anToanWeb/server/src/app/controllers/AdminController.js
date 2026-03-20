import {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getUserStats,
  findUserById,
} from '../models/UserModel.js';
import {
  getAll,
  getById,
} from '../models/ProductModel.js';
import { decryptFields } from '../../config/encryption.js';
import pool from '../../config/database.js';

// ==================== USER MANAGEMENT ====================

// Get all users
export const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.status(200).json({
      success: true,
      message: "Get all users successfully",
      data: users,
    });
  } catch (error) {
    console.error("❌ Error fetching users:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await findUserById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Loại bỏ password trước khi trả về
    const { password, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      message: "Get user successfully",
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error("❌ Error fetching user:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update user role
export const updateRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Role must be 'admin' or 'user'",
      });
    }

    // Không cho phép tự đổi role của chính mình
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const result = await updateUserRole(userId, role);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
    });
  } catch (error) {
    console.error("❌ Error updating user role:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete user
export const removeUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Không cho phép xóa chính mình
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const result = await deleteUser(userId);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting user:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================== PRODUCT MANAGEMENT ====================

// Get all products (admin view)
export const getProducts = async (req, res) => {
  try {
    const products = await getAll();
    return res.status(200).json({
      success: true,
      message: "Get all products successfully",
      data: products,
    });
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create product
export const createProduct = async (req, res) => {
  try {
    const { name, category, image, new_price, old_price, is_new_collection } = req.body;

    if (!name || !category || !new_price) {
      return res.status(400).json({
        success: false,
        message: "Name, category, and new_price are required",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO products (name, category, image, new_price, old_price, is_new_collection)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, category, image || null, new_price, old_price || null, is_new_collection || 0]
    );

    const product = await getById(result.insertId);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product[0],
    });
  } catch (error) {
    console.error("❌ Error creating product:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { name, category, image, new_price, old_price, is_new_collection } = req.body;

    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (category) {
      updateFields.push('category = ?');
      updateValues.push(category);
    }
    if (image !== undefined) {
      updateFields.push('image = ?');
      updateValues.push(image);
    }
    if (new_price) {
      updateFields.push('new_price = ?');
      updateValues.push(new_price);
    }
    if (old_price !== undefined) {
      updateFields.push('old_price = ?');
      updateValues.push(old_price);
    }
    if (is_new_collection !== undefined) {
      updateFields.push('is_new_collection = ?');
      updateValues.push(is_new_collection);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields to update",
      });
    }

    updateValues.push(productId);

    const [result] = await pool.query(
      `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const product = await getById(productId);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product[0],
    });
  } catch (error) {
    console.error("❌ Error updating product:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete product
export const removeProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const [result] = await pool.query(`DELETE FROM products WHERE id = ?`, [productId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================== STATISTICS ====================

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    // User statistics
    const userStats = await getUserStats();

    // Product statistics
    const [productStats] = await pool.query(
      `SELECT 
        COUNT(*) as total_products,
        COUNT(DISTINCT category) as total_categories,
        SUM(CASE WHEN is_new_collection = 1 THEN 1 ELSE 0 END) as new_collection_count
       FROM products`
    );

    // Cart statistics
    const [cartStats] = await pool.query(
      `SELECT 
        COUNT(DISTINCT userId) as total_cart_users,
        SUM(quantity) as total_items_in_carts
       FROM carts`
    );

    // Recent users (last 7 days)
    const [recentUsers] = await pool.query(
      `SELECT COUNT(*) as count 
       FROM users 
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
    );

    return res.status(200).json({
      success: true,
      message: "Get dashboard statistics successfully",
      data: {
        users: userStats,
        products: productStats[0],
        carts: cartStats[0],
        recentUsers: recentUsers[0].count,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching dashboard stats:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all carts (admin view)
export const getAllCarts = async (req, res) => {
  try {
    const [carts] = await pool.query(
      `SELECT 
        c.id,
        c.userId,
        c.productId,
        c.quantity,
        c.createdAt,
        c.updatedAt,
        u.email as user_email,
        u.first_name,
        u.last_name,
        p.name as product_name,
        p.new_price,
        p.image
       FROM carts c
       JOIN users u ON c.userId = u.id
       JOIN products p ON c.productId = p.id
       ORDER BY c.createdAt DESC`
    );

    return res.status(200).json({
      success: true,
      message: "Get all carts successfully",
      data: carts,
    });
  } catch (error) {
    console.error("❌ Error fetching carts:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all orders (admin view)
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const parsedLimit = parseInt(limit, 10);
    const parsedOffset = parseInt(offset, 10);

    const [orders] = await pool.query(
      `SELECT 
        o.id,
        o.order_number,
        o.user_id,
        u.email AS user_email,
        CONCAT(u.first_name, ' ', u.last_name) AS user_name,
        o.total_amount,
        o.status,
        o.shipping_name,
        o.shipping_phone,
        o.shipping_email,
        o.shipping_address,
        o.shipping_city,
        o.payment_method,
        o.payment_status,
        o.created_at,
        o.updated_at,
        COUNT(oi.id) AS total_items
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [parsedLimit, parsedOffset]
    );

    // Lấy tổng số đơn hàng
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM orders`
    );
    const total = countResult[0].total;

    // Giải mã thông tin nhạy cảm cho admin xem
    // Không cho admin thấy số điện thoại hoặc thông tin ngân hàng/tài khoản
    const decryptedOrders = orders.map(order => {
      const d = decryptFields(order, ['shipping_email', 'shipping_address']);
      if (d.hasOwnProperty('shipping_phone')) d.shipping_phone = null;
      // Remove any bank/account hashed fields so admin cannot see them
      delete d.bank_name_hashed;
      delete d.bank_account_hashed;
      delete d.bank_account_last4;
      delete d.bank_name;
      delete d.bank_account;
      return d;
    });

    return res.status(200).json({
      success: true,
      message: "Get all orders successfully",
      data: decryptedOrders,
      pagination: {
        total,
        limit: parsedLimit,
        offset: parsedOffset,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching orders:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get order details by ID (admin view)
export const getOrderDetailsAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;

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
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    // Giải mã thông tin nhạy cảm nhưng không lộ số điện thoại
    const decryptedOrder = decryptFields(
      order,
      ['shipping_email', 'shipping_address']
    );
    if (decryptedOrder.hasOwnProperty('shipping_phone')) decryptedOrder.shipping_phone = null;
    // Remove any bank/account hashed fields so admin cannot see them
    delete decryptedOrder.bank_name_hashed;
    delete decryptedOrder.bank_account_hashed;
    delete decryptedOrder.bank_account_last4;
    delete decryptedOrder.bank_name;
    delete decryptedOrder.bank_account;

    // Lấy chi tiết sản phẩm trong đơn hàng
    const [items] = await pool.query(
      `SELECT oi.*, p.name AS current_product_name, p.image AS current_product_image
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?
       ORDER BY oi.id`,
      [orderId]
    );

    return res.status(200).json({
      success: true,
      message: "Get order details successfully",
      data: {
        ...decryptedOrder,
        items: items,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching order details:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

