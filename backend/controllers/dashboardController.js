const Client = require("../models/Client");
const Project = require("../models/Project");
const { asyncHandler } = require("../utils/apiUtils");

exports.getDashboardStats = asyncHandler(async (req, res) => {
    const owner = req.user._id;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const [
        totalClients,
        activeClients,
        totalProjects,
        pendingProjects,
        inProgressProjects,
        completedProjects,
        onHoldProjects,
        overdueProjects,
        financialStats,
        recentProjects
    ] = await Promise.all([
        Client.countDocuments({ owner }),

        Client.countDocuments({
            owner,
            status: "Active"
        }),

        Project.countDocuments({ owner }),

        Project.countDocuments({
            owner,
            status: "Pending"
        }),

        Project.countDocuments({
            owner,
            status: "In Progress"
        }),

        Project.countDocuments({
            owner,
            status: "Completed"
        }),

        Project.countDocuments({
            owner,
            status: "On Hold"
        }),

        Project.countDocuments({
            owner,
            deadline: { $lt: today },
            status: { $ne: "Completed" }
        }),

        Project.aggregate([
            { $match: { owner } },
            {
                $group: {
                    _id: null,
                    totalBudget: { $sum: "$budget" },
                    totalReceived: { $sum: "$paidAmount" },
                    averageProgress: { $avg: "$progress" }
                }
            }
        ]),

        Project.find({ owner })
            .select("title client budget paidAmount status progress deadline createdAt")
            .populate({
                path: "client",
                select: "name company",
                match: { owner }
            })
            .sort({ createdAt: -1 })
            .limit(5)
    ]);

    const finance = financialStats[0] || {
        totalBudget: 0,
        totalReceived: 0,
        averageProgress: 0
    };

    const pendingAmount =
        finance.totalBudget - finance.totalReceived;

    const paymentPercentage =
        finance.totalBudget > 0
            ? Math.round(
                finance.totalReceived /
                finance.totalBudget * 100
            )
            : 0;

    res.status(200).json({
        clients: {
            total: totalClients,
            active: activeClients,
            inactive: totalClients - activeClients
        },
        projects: {
            total: totalProjects,
            pending: pendingProjects,
            inProgress: inProgressProjects,
            completed: completedProjects,
            onHold: onHoldProjects,
            overdue: overdueProjects,
            averageProgress: Math.round(
                finance.averageProgress || 0
            )
        },
        finance: {
            totalBudget: finance.totalBudget,
            totalReceived: finance.totalReceived,
            pendingAmount,
            paymentPercentage
        },
        recentProjects
    });
});