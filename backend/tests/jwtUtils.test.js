const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const {
    createAccessToken,
    verifyAccessToken
} = require("../utils/jwtUtils");

const secret = "test-only-signing-secret";
const userId = "0123456789abcdef01234567";

test("issued access tokens have distinct identifiers and expirations", () => {
    const first = verifyAccessToken(
        createAccessToken(userId, secret),
        secret
    );
    const second = verifyAccessToken(
        createAccessToken(userId, secret),
        secret
    );

    assert.equal(first.id, userId);
    assert.ok(first.jti);
    assert.notEqual(first.jti, second.jti);
    assert.ok(first.exp > Math.floor(Date.now() / 1000));
});

test("verification rejects access tokens without a jti", () => {
    const token = jwt.sign(
        { id: userId },
        secret,
        { algorithm: "HS256", expiresIn: "1h" }
    );

    assert.throws(
        () => verifyAccessToken(token, secret),
        /Invalid token claims/
    );
});
