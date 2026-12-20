const mongoose = require("mongoose");
const Client = require("../models/Client");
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
    name: "string",
    email: "string",
    phone: "string",
    company: "string",
    address: "string",
    status: "string"
};

// Create client
exports.createClient = asyncHandler(async (req, res) => {
    const data = allowedData(req.body, fields);
    if (Object.hasOwn(data, "name")) {
        data.name = trimmedNonBlank(data.name);
        if (!data.name) {
            throw new ApiError(400, "Client name cannot be blank");
        }
    }

    const client = await Client.create({
        ...data,
        owner: req.user._id
    });

    res.status(201).json(client);
});

// Get all clients belonging to the user
exports.getClients = asyncHandler(async (req, res) => {
    const { limit, skip } = pagination(req.query);

    const clients = await Client.find({
        owner: req.user._id
    })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit);

    res.status(200).json(clients);
});

// Get a single client
exports.getClient = asyncHandler(async (req, res) => {
    validateId(req.params.id);

    const client = await Client.findOne({
        _id: req.params.id,
        owner: req.user._id
    });

    if (!client) {
        throw new ApiError(404, "Client not found");
    }

    res.status(200).json(client);
});

// Update client
exports.updateClient = asyncHandler(async (req, res) => {
    validateId(req.params.id);

    const data = allowedData(req.body, fields);
    if (Object.hasOwn(data, "name")) {
        data.name = trimmedNonBlank(data.name);
        if (!data.name) {
            throw new ApiError(400, "Client name cannot be blank");
        }
    }

    const client = await Client.findOneAndUpdate(
        {
            _id: req.params.id,
            owner: req.user._id
        },
        { $set: data },
        {
            new: true,
            runValidators: true
        }
    );

    if (!client) {
        throw new ApiError(404, "Client not found");
    }

    res.status(200).json(client);
});

// Delete client safely
exports.deleteClient = asyncHandler(async (req, res) => {
    const id = req.params.id;
    const owner = req.user._id;

    await mongoose.connection.transaction(async (session) => {
        await lockClient(id, owner, session);

        const hasProjects = await Project.exists({
            client: id
        }).session(session);

        if (hasProjects) {
            throw new ApiError(
                409,
                "Cannot delete a client with associated projects"
            );
        }

        await Client.deleteOne(
            { _id: id, owner },
            { session }
        );
    });

    res.status(200).json({
        message: "Client deleted successfully"
    });
});