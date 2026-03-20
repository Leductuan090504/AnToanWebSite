// import lib, routes and database
import express from "express";
import dotenv from "dotenv";
// config
dotenv.config();
import cors from "cors";
import cookieParser from "cookie-parser";

// 🛡️ Import security middlewares
import { generalLimiter } from "./middleware/rateLimiter.js";
import {
  helmetConfig,
  hppProtection,
  requestSizeLimiter,
  sqlInjectionProtection,
  timeoutProtection,
  ipTracker
} from "./middleware/security.js";

import productRoutes from "./routes/products.js";
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import adminRoutes from "./routes/admin.js";
import orderRoutes from "./routes/orders.js";



const app = express();
const PORT = process.env.PORT || 5000;

// import testConnection function
import { testConnection } from "./config/database.js";

// connect database với retry logic
const connectDB = async () => {
  try {
    await testConnection(5, 2000); // Thử 5 lần, mỗi lần cách nhau 2 giây
    console.log("✅ MySQL database connected successfully");
  } catch (error) {
    console.error("\n❌ =========================================");
    console.error("❌ MySQL connection failed after all retries");
    console.error("❌ =========================================\n");
    console.error("Error details:", error.message);
    console.error("\n💡 Please check the error messages above for specific troubleshooting steps.");
    process.exit(1);
  }
};

// middlewares
// 🛡️ Security middlewares - Áp dụng TRƯỚC các middleware khác
app.use(helmetConfig); // Bảo vệ HTTP headers
app.use(timeoutProtection(30000)); // Timeout 30 giây
app.use(ipTracker); // Track IP và log requests
app.use(requestSizeLimiter); // Giới hạn kích thước request
app.use(sqlInjectionProtection); // Bảo vệ SQL injection
app.use(hppProtection); // Bảo vệ HTTP Parameter Pollution

// Standard middlewares
app.use(cookieParser());
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.disable("x-powered-by");
app.use(express.json({ limit: '10mb' })); // Giới hạn JSON payload
app.use(
  express.urlencoded({
    extended: true,
    limit: '10mb' // Giới hạn URL-encoded payload
  })
);

// 🔒 Rate limiting - Áp dụng cho toàn bộ API
app.use('/api/', generalLimiter);

// routes
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/carts", cartRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/orders", orderRoutes);

// start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();

