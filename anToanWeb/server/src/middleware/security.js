import helmet from 'helmet';
import hpp from 'hpp';

// 🛡️ Helmet - Bảo vệ headers HTTP
export const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000, // 1 năm
        includeSubDomains: true,
        preload: true
    },
    frameguard: {
        action: 'deny' // Ngăn clickjacking
    },
    noSniff: true, // Ngăn MIME type sniffing
    xssFilter: true, // Bật XSS filter
});

// 🔐 HPP - Ngăn HTTP Parameter Pollution
export const hppProtection = hpp();

// 📊 Request size limiter - Giới hạn kích thước request
export const requestSizeLimiter = (req, res, next) => {
    const contentLength = req.headers['content-length'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (contentLength && parseInt(contentLength) > maxSize) {
        return res.status(413).json({
            success: false,
            message: 'Request quá lớn. Kích thước tối đa là 10MB'
        });
    }
    next();
};

// 🚫 SQL Injection Protection - Kiểm tra input nguy hiểm
export const sqlInjectionProtection = (req, res, next) => {
    const suspiciousPatterns = [
        /(\%27)|(\')|(\-\-)|(\%23)|(#)/i, // SQL meta-characters
        /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/i, // SQL injection patterns
        /\w*((\%27)|(\'))((\%6F)|o|(\%4F))((\%72)|r|(\%52))/i, // OR patterns
        /exec(\s|\+)+(s|x)p\w+/i, // exec stored procedures
    ];

    const checkInput = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                for (let pattern of suspiciousPatterns) {
                    if (pattern.test(obj[key])) {
                        return true;
                    }
                }
            } else if (typeof obj[key] === 'object') {
                if (checkInput(obj[key])) return true;
            }
        }
        return false;
    };

    if (checkInput(req.body) || checkInput(req.query) || checkInput(req.params)) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ. Phát hiện ký tự nguy hiểm'
        });
    }

    next();
};

// ⏱️ Timeout Protection - Ngăn slow request attack
export const timeoutProtection = (timeoutMs = 30000) => {
    return (req, res, next) => {
        req.setTimeout(timeoutMs, () => {
            res.status(408).json({
                success: false,
                message: 'Request timeout'
            });
        });
        next();
    };
};

// 🔍 IP Tracking - Log suspicious activities
export const ipTracker = (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    // Log để tracking (có thể lưu vào database sau)
    console.log(`[${new Date().toISOString()}] IP: ${ip} | Method: ${req.method} | Path: ${req.path} | UA: ${userAgent}`);

    next();
};
