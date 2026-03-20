import {
  addToCartModel,
  deleteProductInCartModel,
  getCartByUserIdModel,
} from "../models/CartModel.js";

export const addToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.id;

  try {
    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity",
      });
    }

    const cart = await addToCartModel(userId, productId, quantity);
    
    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      data: cart, // trả về toàn bộ giỏ hàng
    });
  } catch (error) {
    console.error("❌ Error addToCart:", error);
    console.error("   - Error code:", error.code);
    console.error("   - Error message:", error.message);
    
    // Xử lý các lỗi SQL cụ thể
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({ 
        success: false, 
        message: "Database table does not exist. Please check your database setup." 
      });
    }
    if (error.code === 'ER_BAD_FIELD_ERROR') {
      return res.status(500).json({ 
        success: false, 
        message: "Database column error. Please check your database schema." 
      });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ 
        success: false, 
        message: "Product or user does not exist." 
      });
    }
    
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProductInCart = async (req, res) => {
  const { productId } = req.params;
  const userId = req.user.id;
  try {
    const result = await deleteProductInCartModel(userId, productId);
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found in cart" });
    }
    res.status(200).json({
      success: true,
      message: "Product removed from cart",
      data: result.cart, // Trả về danh sách cart còn lại
    });
  } catch (error) {
    console.error("❌ Error deleteProductInCart:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCartByUserId = async (req, res) => {
  const userId = req.user.id;
  try {
    const cart = await getCartByUserIdModel(userId);
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    console.error("Error getCartByUserId:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
