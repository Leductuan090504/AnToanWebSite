# 🛍️ E-Commerce Backend Server

Đây là phần **Backend (Server)** của dự án E-Commerce.  
Server được xây dựng bằng **Node.js**, **Express**, và **MySQL** để xử lý API cho sản phẩm, người dùng, và giỏ hàng.

---

## 🚀 Công nghệ sử dụng

- **Node.js** – môi trường chạy JavaScript phía server  
- **Express.js** – framework xây dựng RESTful API  
- **MySQL** – hệ quản trị cơ sở dữ liệu quan hệ  
- **dotenv** – quản lý biến môi trường  
- **bcrypt** – mã hoá mật khẩu người dùng  
- **cors** – hỗ trợ truy cập API từ frontend  

---

## ⚙️ Cấu trúc thư mục
```plaintext
server/
│
├── src/
│   ├── app/
│   │   ├── controllers/           # Xử lý logic API 
│   │   │   ├── AuthController.js
│   │   │   ├── CartController.js
│   │   │   └── ProductController.js
│   │   │
│   │   ├── models/                # Các hàm thao tác với MySQL 
│   │   │   ├── UserModel.js
│   │   │   ├── CartModel.js
│   │   │   └── ProductModel.js
│   │   │
│   │   ├── middlewares/           # Middleware (veryfi)
│   │   │   └── verify.js
│   │   │
│   │   ├── routes/                # Định nghĩa các endpoint API
│   │   │   ├── auth.js
│   │   │   ├── cart.js
│   │   │   ├── products.js
│   │   │   └── index.js           
│   │   │
│   │   └── config/                # Kết nối database
│   │       └── database.js
│   │
│   └── index.js                   # File khởi động Express app
│
├── .env                           # Chứa biến môi trường (PORT, DB info,...)
├── .gitignore
├── package.json
├── package-lock.json
└── README.md  # giải thích về server
```

