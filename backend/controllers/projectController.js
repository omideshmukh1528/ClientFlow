const mongoose = require("mongoose");
const Project = require("../models/Project");

const {
    ApiError,
    asyncHandler,
    validateId,
    allowedData,
    pagination,
    lockClient,
    trimmedNonBlank
} = require("../utils/apiUtils");

const fields = {
    title: "string",
    description: "string",
    client: "string",
    budget: "number",
    paidAmount: "number",
    startDate: "string",
    deadline: "string",
    status: "string",
    priority: "string",
    progress: "number"
};

function projectData(body) {
    const data = allowedData(body, fields);
    if (Object.hasOwn(data, "title")) {
        data.title = trimmedNonBlank(data.title);
        if (!data.title) {
            throw new ApiError(400, "Project title cannot be blank");
        }
    }

    for (const key of ["startDate", "deadline"]) {
        if (Object.hasOwn(data, key)) {
            const date = new Date(data[key]);

            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(data[key]) ||
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== data[key]
            ) {
                throw new ApiError(
                    400, "Use valid YYYY-MM-DD dates"
                );
            }
        }
    }

    return data;
}

// Create project
exports.createProject = asyncHandler(async (req, res) => {
    const data = projectData(req.body);
    const owner = req.user._id;

    const project = await mongoose.connection.transaction(
        async (session) => {
            await lockClient(data.client, owner, session);

            const newProject = new Project({
                ...data,
                owner
            });

            await newProject.save({ session });

            return newProject;
        }
    );

    res.status(201).json(project);
});

// Get all user projects
exports.getProjects = asyncHandler(async (req, res) => {
    const owner = req.user._id;
    const { limit, skip } = pagination(req.query);

    const projects = await Project.find({ owner })
        .populate({
            path: "client",
            select: "name company",
            match: { owner }
        })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit);

    res.status(200).json(projects);
});

// Get individual project
exports.getProject = asyncHandler(async (req, res) => {
    validateId(req.params.id);

    const owner = req.user._id;

    const project = await Project.findOne({
        _id: req.params.id,
        owner
    }).populate({
        path: "client",
        select: "name company",
        match: { owner }
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    res.status(200).json(project);
});

// Update project
exports.updateProject = asyncHandler(async (req, res) => {
    validateId(req.params.id);

    const data = projectData(req.body);
    const owner = req.user._id;

    const updated = await mongoose.connection.transaction(
        async (session) => {
            const project = await Project.findOne({
                _id: req.params.id,
                owner
            }).session(session);

            if (!project) {
                throw new ApiError(404, "Project not found");
            }

            await lockClient(
                data.client ?? project.client,
                owner,
                session
            );

            Object.assign(project, data);

            await project.save({ session });

            return project;
        }
    );

    res.status(200).json(updated);
});

// Delete project
exports.deleteProject = asyncHandler(async (req, res) => {
    validateId(req.params.id);

    const project = await Project.findOneAndDelete({
        _id: req.params.id,
        owner: req.user._id
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    res.status(200).json({
        message: "Project deleted successfully"
    });
});