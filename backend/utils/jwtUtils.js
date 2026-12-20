const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function createAccessToken(userId, secret, expiresIn = "1h") {
    return jwt.sign(
        { id: userId },
        secret,
        {
            expiresIn,
            algorithm: "HS256",
            jwtid: crypto.randomUUID()
        }
    );
}

function verifyAccessToken(token, secret) {
    const decoded = jwt.verify(
        token,
        secret,
        { algorithms: ["HS256"] }
    );

    if (
        !mongoose.isObjectIdOrHexString(decoded.id) ||
        typeof decoded.jti !== "string" ||
        !decoded.jti ||
        !Number.isFinite(decoded.exp)
    ) {
        throw new Error("Invalid token claims");
    }

    return decoded;
}

module.exports = {
    createAccessToken,
    verifyAccessToken
};
