import express from "express";
import {
  register,
  login,
  refreshToken,
  logout,
  changePassword,
} from "../app/controllers/AuthController.js";
import { generateCaptcha } from "../app/controllers/CaptchaController.js";

import { verifyToken } from "../middlewares/verify.js";

// 🔒 Import rate limiters
import {
  loginLimiter,
  registerLimiter,
  passwordChangeLimiter
} from "../middleware/rateLimiter.js";

const router = express.Router();

// 📝 Register - Giới hạn 5 tài khoản/giờ từ 1 IP
router.post("/register", registerLimiter, register);

// 🖼️ Captcha - Không giới hạn quá nghiêm
router.get("/captcha", generateCaptcha);

// 🔐 Login - Giới hạn 10 lần/15 phút
router.post("/login", loginLimiter, login);

// 🔄 Refresh token - Sử dụng general limiter
router.post("/refresh-token", refreshToken);

// 🚪 Logout - Yêu cầu authentication
router.post("/logout", verifyToken, logout);

// 🔑 Change password - Giới hạn 5 lần/giờ + yêu cầu authentication
router.post("/change-password", verifyToken, passwordChangeLimiter, changePassword);

export default router;
