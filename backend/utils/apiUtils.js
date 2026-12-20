const mongoose = require("mongoose");
const Client = require("../models/Client");
const { trimmedNonBlank } = require("./inputValidation");

class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function asyncHandler(fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

function validateId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        throw new ApiError(400, "Invalid ID");
    }
}

function allowedData(body, fields) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new ApiError(400, "Invalid request body");
    }

    const data = {};

    for (const [key, value] of Object.entries(body)) {
        if (!Object.hasOwn(fields, key)) {
            throw new ApiError(400, "Unsupported request field");
        }

        if (typeof value !== fields[key]) {
            throw new ApiError(400, "Invalid field type");
        }

        data[key] = value;
    }

    if (!Object.keys(data).length) {
        throw new ApiError(400, "Request body cannot be empty");
    }

    return data;
}

function pagination(query) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 50);

    if (
        !Number.isInteger(page) || page < 1 || page > 1000 ||
        !Number.isInteger(limit) || limit < 1 || limit > 100
    ) {
        throw new ApiError(400, "Invalid pagination");
    }

    return { limit, skip: (page - 1) * limit };
}

async function lockClient(id, owner, session) {
    validateId(id);

    const client = await Client.findOneAndUpdate(
        { _id: id, owner },
        { $inc: { relationVersion: 1 } },
        { new: true, session, timestamps: false }
    ).select("_id");

    if (!client) {
        throw new ApiError(404, "Client not found");
    }

    return client;
}

function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof ApiError) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (error.name === "ValidationError" ||
        error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid input data"
        });
    }

    if (error.name === "VersionError") {
        return res.status(409).json({
            message: "Record changed. Refresh and try again."
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Duplicate record"
        });
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON body"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body too large"
        });
    }

    console.error("API error:", error.name);

    res.status(500).json({
        message: "Internal server error"
    });
}

module.exports = {
    ApiError,
    asyncHandler,
    validateId,
    allowedData,
    pagination,
    lockClient,
    trimmedNonBlank,
    errorHandler
};