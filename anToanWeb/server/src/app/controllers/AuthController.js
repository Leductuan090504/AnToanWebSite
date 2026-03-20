import {
  findUserByEmail,
  createUser,
  findUserById,
  updatePassword,
  incrementFailedLogin,
  resetFailedLogin,
  setLockUntil,
} from "../models/UserModel.js";
import { verifyCaptcha } from "./CaptchaController.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const generateAccessToken = (user) => {
  return jwt.sign({ id: user.id }, process.env.JWT_ACCESSTOKEN_KEY, {
    expiresIn: "60s",
  });
};

const generateRefreshToken = (user) => {
  return jwt.sign({ id: user.id }, process.env.JWT_REFRESHTOKEN_KEY, {
    expiresIn: "365d",
  });
};

export const register = async (req, res) => {
  try {
    const {
      email,
      firstName,
      lastName,
      gender,
      age,
      password,
      confirmPassword,
      birthDate,
    } = req.body;

    // 1️⃣ Check for missing fields
    if (
      !email ||
      !firstName ||
      !lastName ||
      !gender ||
      !age ||
      !password ||
      !confirmPassword ||
      !birthDate
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Please fill in all fields" });
    }

    // 2️⃣ Validate password strength
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}\[\]|\\:;"'<>,.?/~`]).{8,}$/;
    if (!passwordPattern.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include lowercase, uppercase, number, and special character",
      });
    }

    // 3️⃣ Check if passwords match
    if (password !== confirmPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Passwords do not match" });
    }

    // 4️⃣ Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email đã được sử dụng" });
    }

    // 4️⃣ Hash the password using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5️⃣ Create the new user
    const userId = await createUser({
      email,
      firstName,
      lastName,
      gender,
      age,
      password: hashedPassword,
      birthDate,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { id: userId, email, firstName, lastName },
    });
  } catch (error) {
    console.error("❌ Registration error:", error);
    console.error("   - Error code:", error.code);
    console.error("   - Error message:", error.message);
    console.error("   - Error sql:", error.sql);

    // Xử lý các lỗi SQL cụ thể
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: "Email đã được sử dụng"
      });
    }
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

    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email } = req.body;
  try {
    // Kiểm tra có đủ dữ liệu không
    if (!email || !req.body.password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Tìm người dùng theo email
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Tài khoản hoặc mật khẩu sai",
      });
    }

    // Kiểm tra tài khoản bị khoá không (lock_until)
    if (user.lock_until && new Date(user.lock_until) > new Date()) {
      const lockSeconds = Math.ceil((new Date(user.lock_until) - new Date()) / 1000);
      return res.status(423).json({
        success: false,
        message: `Account locked. Try again in ${lockSeconds} seconds.`,
        requireNewCaptcha: true,
      });
    }

    // Verify captcha first (required)
    const { captchaId, captchaAnswer } = req.body;
    const isCaptchaValid = verifyCaptcha(captchaId, captchaAnswer);

    if (!isCaptchaValid) {
      // Captcha sai → tăng số lần thất bại
      await incrementFailedLogin(user.id);
      const updatedUser = await findUserByEmail(email);

      // Kiểm tra nếu đã sai >= 5 lần → khóa tài khoản
      if (updatedUser.failed_login_attempts >= 5) {
        const lockMinutes = 5;
        await setLockUntil(user.id, lockMinutes);
        return res.status(423).json({
          success: false,
          message: `Account locked due to multiple failed attempts. Try again in ${lockMinutes} minutes.`,
          requireNewCaptcha: true,
          failedAttempts: updatedUser.failed_login_attempts,
        });
      }

      return res.status(400).json({
        success: false,
        message: "Invalid captcha",
        requireNewCaptcha: true,
        failedAttempts: updatedUser.failed_login_attempts,
      });
    }

    // So sánh mật khẩu nhập vào với mật khẩu đã mã hoá
    const isPasswordValid = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isPasswordValid) {
      // Password sai → tăng số lần thất bại
      await incrementFailedLogin(user.id);
      const updatedUser = await findUserByEmail(email);

      // Kiểm tra nếu đã sai >= 5 lần → khóa tài khoản
      if (updatedUser.failed_login_attempts >= 5) {
        const lockMinutes = 5;
        await setLockUntil(user.id, lockMinutes);
        return res.status(423).json({
          success: false,
          message: `Account locked due to multiple failed attempts. Try again in ${lockMinutes} minutes.`,
          requireNewCaptcha: true,
          failedAttempts: updatedUser.failed_login_attempts,
        });
      }

      return res.status(401).json({
        success: false,
        message: "Tài khoản hoặc mật khẩu sai",
        requireNewCaptcha: true,
        failedAttempts: updatedUser.failed_login_attempts,
      });
    }

    // Nếu login thành công, reset failed attempts and lock
    await resetFailedLogin(user.id);

    // Loại bỏ password trước khi trả về
    const { password: _, ...userWithoutPassword } = user;

    // generate token
    const accessToken = generateAccessToken(userWithoutPassword);
    const refreshToken = generateRefreshToken(userWithoutPassword);

    res.cookie("refreshToken", refreshToken, { httpOnly: true });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: { userWithoutPassword, accessToken },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const refreshToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  try {
    if (!refreshToken) {
      return res
        .status(401)
        .json({ success: false, message: "You're not authenticated" });
    }

    jwt.verify(refreshToken, process.env.JWT_REFRESHTOKEN_KEY, (err, user) => {
      if (err) {
        return res
          .status(401)
          .json({ success: false, message: "Refreshtoken is invalid" });
      }

      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);

      res.cookie("refreshToken", newRefreshToken, { httpOnly: true });

      return res
        .status(200)
        .json({ success: true, accessToken: newAccessToken });
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await findUserById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res.clearCookie("refreshToken", {
      httpOnly: true,
    });
    res.status(200).json({ success: true, message: "Logout success" });
  } catch (error) {
    console.error("Logout error", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

// Đổi mật khẩu - An toàn với các biện pháp bảo mật
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy từ JWT token đã verify
    const { oldPassword, newPassword, confirmPassword } = req.body;

    // 1️⃣ Validation: Kiểm tra các trường bắt buộc
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin",
      });
    }

    // 2️⃣ Validation: Kiểm tra mật khẩu mới và xác nhận khớp nhau
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới và xác nhận mật khẩu không khớp",
      });
    }

    // 3️⃣ Validation: Kiểm tra mật khẩu mới không trùng với mật khẩu cũ
    if (oldPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải khác với mật khẩu cũ",
      });
    }

    // 4️⃣ Validation: Kiểm tra độ mạnh của mật khẩu mới
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}\[\]|\\:;"'<>,.?/~`]).{8,}$/;
    if (!passwordPattern.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Mật khẩu mới phải tối thiểu 8 ký tự và chứa chữ thường, chữ in hoa, số và ký tự đặc biệt",
      });
    }

    // 5️⃣ Validation: Giới hạn độ dài để tránh DoS
    if (newPassword.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu quá dài (tối đa 128 ký tự)",
      });
    }

    // 6️⃣ Tìm user và verify mật khẩu cũ
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Người dùng không tồn tại",
      });
    }

    // 7️⃣ So sánh mật khẩu cũ với mật khẩu trong database
    const isOldPasswordValid = await bcrypt.compare(
      oldPassword,
      user.password
    );
    if (!isOldPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Mật khẩu cũ không chính xác",
      });
    }

    // 8️⃣ Hash mật khẩu mới với bcrypt (salt rounds = 10)
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 9️⃣ Cập nhật mật khẩu mới vào database
    await updatePassword(userId, hashedNewPassword);

    // ✅ Thành công
    return res.status(200).json({
      success: true,
      message: "Đổi mật khẩu thành công",
    });
  } catch (error) {
    console.error("❌ Change password error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Đã xảy ra lỗi khi đổi mật khẩu",
    });
  }
};
