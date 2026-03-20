import { findUserById } from '../app/models/UserModel.js';

// Middleware kiểm tra quyền admin
export const checkAdmin = async (req, res, next) => {
  try {
    // Lấy thông tin user từ token (đã được verify bởi verifyToken middleware)
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: "You're not authenticated" 
      });
    }

    // Lấy thông tin user từ database
    const user = await findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    // Kiểm tra role
    if (user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: "Access denied. Admin privileges required." 
      });
    }

    // Thêm thông tin user vào request để sử dụng ở các middleware/controller tiếp theo
    req.userInfo = user;
    next();
  } catch (error) {
    console.error("❌ Error in checkAdmin middleware:", error);
    return res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

