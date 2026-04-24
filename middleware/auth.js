const jwt = require('jsonwebtoken');

/**
 * ১. টোকেন যাচাই করার ফাংশন
 */
const verifyToken = (req, res, next) => {
    // দিদারুল ভাই, অনেক সময় হেডার কেস-সেন্সিটিভ হয়, তাই এভাবে চেক করা নিরাপদ
    const authHeader = req.headers['authorization'] || req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log("❌ Auth Header missing or invalid format");
        return res.status(401).json({
            success: false,
            message: "Access Denied. No valid token format provided."
        });
    }

    try {
        // টোকেনটি নিয়ে কোটেশন বা স্পেস ক্লিন করা
        let token = authHeader.split(" ")[1];
        if (token) {
            token = token.replace(/['"]+/g, '').trim();
        }

        if (!token) {
            return res.status(401).json({ success: false, message: "Token extraction failed." });
        }

        // টোকেন ভেরিফাই করা
        const verified = jwt.verify(token, process.env.JWT_SECRET);

        // ভেরিফাইড ডাটা (id, role, etc.) req.user-এ রাখা
        req.user = verified;

        next();
    } catch (err) {
        console.error("🔥 JWT Verification Error:", err.message);

        return res.status(401).json({
            success: false,
            message: err.name === 'TokenExpiredError' ? "Token expired. Please login again." : "Invalid Token.",
            error: err.message
        });
    }
};

/**
 * ২. এডমিন কি না তা চেক করার ফাংশন
 */
const isAdmin = (req, res, next) => {
    // নিশ্চিত করছি req.user আছে কি না
    if (req.user && (req.user.role === 'admin' || req.user.isAdmin === true)) {
        next();
    } else {
        console.log(`🚫 Access Denied for user: ${req.user?.id || 'Unknown'}`);
        return res.status(403).json({
            success: false,
            message: "Access Denied: Admin privileges required."
        });
    }
};

module.exports = { verifyToken, isAdmin };