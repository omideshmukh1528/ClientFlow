const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    phone: {
        type: String,
        required: true,
        trim: true,
        match: /^\+?[0-9]{10,15}$/
    },
    company: {
        type: String,
        trim: true,
        maxlength: 150
    },
    address: {
        type: String,
        trim: true,
        maxlength: 300
    },
    status: {
        type: String,
        required: true,
        enum: ["Active", "Inactive"],
        default: "Active"
    },
    relationVersion: {
        type: Number,
        default: 0,
        select: false
    }
}, {
    timestamps: true
});

clientSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Client", clientSchema);