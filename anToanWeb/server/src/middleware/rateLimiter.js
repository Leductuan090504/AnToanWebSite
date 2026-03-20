import rateLimit from 'express-rate-limit';

// 🔒 Rate Limiter cho toàn bộ API - Giới hạn chung
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 100, // Giới hạn 100 requests mỗi 15 phút
    message: {
        success: false,
        message: 'Quá nhiều yêu cầu từ IP này, vui lòng thử lại sau 15 phút'
    },
    standardHeaders: true, // Trả về thông tin rate limit trong `RateLimit-*` headers
    legacyHeaders: false, // Tắt `X-RateLimit-*` headers
    // Tùy chỉnh key generator để track theo IP
    keyGenerator: (req) => {
        return req.ip || req.connection.remoteAddress;
    }
});

// 🔐 Rate Limiter cho đăng nhập - Nghiêm ngặt hơn
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 10, // Giới hạn 10 lần đăng nhập mỗi 15 phút
    skipSuccessfulRequests: true, // Không đếm request thành công
    message: {
        success: false,
        message: 'Quá nhiều lần đăng nhập thất bại, vui lòng thử lại sau 15 phút'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Track theo cả IP và email để chống brute force
        return `${req.ip}-${req.body.email || 'unknown'}`;
    }
});

// 📝 Rate Limiter cho đăng ký - Ngăn spam tài khoản
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 giờ
    max: 5, // Giới hạn 5 tài khoản mới mỗi giờ từ 1 IP
    message: {
        success: false,
        message: 'Quá nhiều tài khoản được tạo từ IP này, vui lòng thử lại sau 1 giờ'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        return req.ip || req.connection.remoteAddress;
    }
});

// 🔑 Rate Limiter cho đổi mật khẩu
export const passwordChangeLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 giờ
    max: 5, // Giới hạn 5 lần đổi mật khẩu mỗi giờ
    message: {
        success: false,
        message: 'Quá nhiều lần đổi mật khẩu, vui lòng thử lại sau 1 giờ'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// 🛒 Rate Limiter cho checkout/thanh toán - Ngăn spam đơn hàng
export const checkoutLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 10, // Giới hạn 10 đơn hàng mỗi 15 phút
    message: {
        success: false,
        message: 'Quá nhiều đơn hàng được tạo, vui lòng thử lại sau'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// 🔍 Rate Limiter cho API tìm kiếm - Ngăn spam search
export const searchLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 phút
    max: 30, // Giới hạn 30 lần tìm kiếm mỗi phút
    message: {
        success: false,
        message: 'Quá nhiều lần tìm kiếm, vui lòng chậm lại'
    },
    standardHeaders: true,
    legacyHeaders: false
});
