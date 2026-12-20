const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

dotenv.config();

const connectDB = require("./config/db");

const clientRoutes = require("./routes/clientRoutes");
const projectRoutes = require("./routes/projectRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");

const { protect } = require("./middleware/authMiddleware");
const { errorHandler } = require("./utils/apiUtils");

const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
}

// Security configuration
app.disable("x-powered-by");
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL ||
        "http://localhost:5173"
}));

app.use(express.json({ limit: "100kb" }));

app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// General API rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many requests. Try again later."
    }
});

// Authentication rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many authentication attempts."
    }
});

app.use("/api", apiLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/login", authLimiter);

// Public authentication routes
app.use("/api/auth", authRoutes);

// Protected business routes
app.use("/api/clients", protect, clientRoutes);
app.use("/api/projects", protect, projectRoutes);
app.use("/api/dashboard", protect, dashboardRoutes);

// Public health check
app.get("/", (req, res) => {
    res.json({
        message: "ClientFlow API is running successfully"
    });
});

// Unknown API endpoint
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// Centralized error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "127.0.0.1";

async function startServer() {
    await connectDB();

    app.listen(PORT, HOST, () => {
        console.log("Server running on port " + PORT);
    });
}

startServer();