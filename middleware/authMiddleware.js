const jwt = require('jsonwebtoken');

/**
 * ১. টোকেন ভেরিফাই করার মিডলওয়্যার
 */
const verifyToken = (req, res, next) => {
    // হেডার থেকে টোকেন নেওয়া
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        console.error("❌ Auth Error: No token found in headers");
        return res.status(403).json({
            success: false,
            message: "No token provided! Access denied."
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            console.error("❌ JWT Verify Error:", err.message);
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid or expired token"
            });
        }

        // টোকেন ডিকোড করে রিকোয়েস্টে সেট করা
        req.user = decoded;
        next();
    });
};

/**
 * ২. অ্যাডমিন রোল চেক করার মিডলওয়্যার
 */
const isAdmin = (req, res, next) => {
    // ইউজার অবজেক্ট এবং রোল চেক করা
    if (req.user && (req.user.role === 'admin' || req.user.role === 'Admin')) {
        next();
    } else {
        console.warn(`⚠️ Access Denied: User role is ${req.user?.role}`);
        return res.status(403).json({
            success: false,
            message: "Require Admin Role! Access restricted."
        });
    }
};

// অবজেক্ট আকারে পরিষ্কারভাবে এক্সপোর্ট করা
module.exports = {
    verifyToken,
    isAdmin
};