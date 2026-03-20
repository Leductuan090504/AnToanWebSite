import pool from "../../config/database.js";

// Thêm sản phẩm vào giỏ
export const addToCartModel = async (userId, productId, quantity = 1) => {
  try {
    console.log(`📝 Attempting to add to cart - userId: ${userId}, productId: ${productId}, quantity: ${quantity}`);
    
    // Kiểm tra sản phẩm đã có trong giỏ chưa
    const [rows] = await pool.execute(
      "SELECT * FROM carts WHERE userId = ? AND productId = ?",
      [userId, productId]
    );

    console.log(`🔍 Found ${rows.length} existing cart item(s)`);

    if (rows.length > 0) {
      // Nếu có rồi thì update số lượng
      console.log(`📝 Updating existing cart item...`);
      const [updateResult] = await pool.execute(
        "UPDATE carts SET quantity = quantity + ? WHERE userId = ? AND productId = ?",
        [quantity, userId, productId]
      );
      console.log(`✅ Updated cart item - userId: ${userId}, productId: ${productId}, affectedRows: ${updateResult.affectedRows}`);
      
      // Verify update
      if (updateResult.affectedRows > 0) {
        const [verifyRows] = await pool.execute(
          "SELECT * FROM carts WHERE userId = ? AND productId = ?",
          [userId, productId]
        );
        if (verifyRows.length > 0) {
          console.log(`✅ Verified: Cart item updated - new quantity: ${verifyRows[0].quantity}`);
        } else {
          console.error(`❌ WARNING: Cart item was NOT found after update!`);
        }
      }
    } else {
      // Nếu chưa có thì insert mới
      console.log(`📝 Inserting new cart item...`);
      const [insertResult] = await pool.execute(
        "INSERT INTO carts (userId, productId, quantity) VALUES (?, ?, ?)",
        [userId, productId, quantity]
      );
      console.log(`✅ Inserted new cart item - userId: ${userId}, productId: ${productId}, insertId: ${insertResult.insertId}, affectedRows: ${insertResult.affectedRows}`);
      
      // Verify insert
      if (insertResult.insertId) {
        const [verifyRows] = await pool.execute(
          "SELECT * FROM carts WHERE id = ?",
          [insertResult.insertId]
        );
        if (verifyRows.length > 0) {
          console.log(`✅ Verified: Cart item with id ${insertResult.insertId} exists in database`);
        } else {
          console.error(`❌ WARNING: Cart item with id ${insertResult.insertId} was NOT found after insert!`);
        }
      }
    }

    // Lấy lại sản phẩm vừa được add (join với bảng products để có thông tin chi tiết)
    const [cart] = await pool.execute(
      `SELECT c.productId AS id, c.quantity, p.name, p.new_price, p.image 
       FROM carts c
       JOIN products p ON c.productId = p.id
       WHERE c.userId = ?`,
      [userId]
    );

    console.log(`📦 Returning ${cart.length} cart item(s) for userId: ${userId}`);
    return cart;
  } catch (error) {
    console.error("❌ Error in addToCartModel:", error);
    console.error("   - userId:", userId);
    console.error("   - productId:", productId);
    console.error("   - quantity:", quantity);
    console.error("   - Error code:", error.code);
    console.error("   - Error message:", error.message);
    console.error("   - Error sql:", error.sql);
    throw error;
  }
};

// Xoá sản phẩm khỏi giỏ
export const deleteProductInCartModel = async (userId, productId) => {
  try {
    // Xoá sản phẩm trong giỏ theo userId + productId
    const [result] = await pool.execute("DELETE FROM carts WHERE userId = ? AND productId = ?", [
      userId,
      productId,
    ]);

    // Sau khi xoá, lấy lại danh sách sản phẩm còn lại trong giỏ
    const [rows] = await pool.execute(
      `SELECT c.productId AS id, c.quantity, p.name, p.new_price, p.image
       FROM carts c
       JOIN products p ON c.productId = p.id
       WHERE c.userId = ?`,
      [userId]
    );

    // Trả về cả affectedRows và danh sách cart
    return {
      affectedRows: result.affectedRows,
      cart: rows
    };
  } catch (error) {
    console.error("❌ Error in deleteProductInCartModel:", error);
    throw error;
  }
};

// Lấy giỏ hàng theo userId
export const getCartByUserIdModel = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT c.productId AS id, c.quantity, p.name, p.new_price, p.image
     FROM carts c
     JOIN products p ON c.productId = p.id
     WHERE c.userId = ?`,
    [userId]
  );
  return rows;
};
