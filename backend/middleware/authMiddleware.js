const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const { verifyAccessToken } = require("../utils/jwtUtils");

exports.protect = async function (req, res, next) {
    const authorization = req.headers.authorization;

    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            message: "Access denied. Token required."
        });
    }

    const token = authorization.split(" ")[1];

    let decoded;

    try {
        decoded = verifyAccessToken(token, process.env.JWT_SECRET);

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const revoked = await RevokedToken.exists({
            jti: decoded.jti,
            expiresAt: { $gt: new Date() }
        });

        if (revoked) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        req.user = await User.findById(decoded.id);

        if (!req.user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.authToken = decoded;
        next();

    } catch (error) {
        res.status(500).json({
            message: "Authentication service unavailable"
        });
    }
};
