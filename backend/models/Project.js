const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },
    description: {
        type: String,
        trim: true,
        maxlength: 2000
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Client",
        required: true
    },
    budget: {
        type: Number,
        required: true,
        min: 0,
        max: 1000000000,
        validate: Number.isSafeInteger
    },
    paidAmount: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        max: 1000000000,
        validate: Number.isSafeInteger
    },
    startDate: {
        type: Date,
        required: true,
        default: function () {
            const date = new Date();
            date.setUTCHours(0, 0, 0, 0);
            return date;
        }
    },
    deadline: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: ["Pending", "In Progress", "Completed", "On Hold"],
        default: "Pending"
    },
    priority: {
        type: String,
        required: true,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },
    progress: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 0,
        validate: Number.isInteger
    }
}, {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: { virtuals: true }
});

projectSchema.virtual("pendingAmount").get(function () {
    return this.budget - this.paidAmount;
});

projectSchema.pre("validate", function () {
    if (this.paidAmount > this.budget) {
        this.invalidate(
            "paidAmount",
            "Paid amount cannot exceed budget"
        );
    }

    if (this.deadline < this.startDate) {
        this.invalidate(
            "deadline",
            "Deadline cannot be before start date"
        );
    }
});

projectSchema.index({ owner: 1, createdAt: -1 });
projectSchema.index({ owner: 1, status: 1, deadline: 1 });
projectSchema.index({ client: 1 });

module.exports = mongoose.model("Project", projectSchema);