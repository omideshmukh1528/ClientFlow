const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const { createAccessToken } = require("../utils/jwtUtils");
const { trimmedNonBlank } = require("../utils/inputValidation");

// Register user
exports.register = async function (req, res) {
    try {
        const { name, email, password } = req.body;
        const normalizedName = trimmedNonBlank(name);

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !normalizedName ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Invalid password length"
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password
        });

        res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            },
            token: createAccessToken(
                user._id,
                process.env.JWT_SECRET,
                process.env.JWT_EXPIRES_IN || "1h"
            )
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid registration data"
            });
        }

        console.error("Registration error");

        res.status(500).json({
            message: "Registration failed"
        });
    }
};

// Login user
exports.login = async function (req, res) {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !user ||
            !(await user.comparePassword(password))
        ) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            },
            token: createAccessToken(
                user._id,
                process.env.JWT_SECRET,
                process.env.JWT_EXPIRES_IN || "1h"
            )
        });

    } catch (error) {
        console.error("Login error");

        res.status(500).json({
            message: "Login failed"
        });
    }
};

// Get logged-in user
exports.getMe = function (req, res) {
    res.status(200).json({
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });
};

exports.logout = async function (req, res) {
    const { jti, exp } = req.authToken;

    await RevokedToken.updateOne(
        { jti },
        {
            $setOnInsert: {
                user: req.user._id,
                expiresAt: new Date(exp * 1000)
            }
        },
        { upsert: true }
    );

    res.status(204).end();
};
