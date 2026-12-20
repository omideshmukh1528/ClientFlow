require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const email = process.argv[2]?.trim().toLowerCase();
const apply = process.argv[3] === "--apply";

async function migrate() {
    if (!email || (process.argv[3] && !apply)) {
        throw new Error(
            "Provide the target account email and optional --apply"
        );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const db = mongoose.connection.db;

    if (db.databaseName !== "clientflow") {
        throw new Error("Unexpected database name");
    }

    const users = db.collection("users");
    const clients = db.collection("clients");
    const projects = db.collection("projects");

    const user = await users.findOne(
        { email },
        { projection: { _id: 1, email: 1 } }
    );

    if (!user) {
        throw new Error("Target user not found");
    }

    async function inspect(session) {
        const allClients = await clients.find({}, { session }).toArray();
        const allProjects = await projects.find({}, { session }).toArray();

        const clientMap = new Map(
            allClients.map(c => [String(c._id), c])
        );

        // Reject orphaned or conflicting relationships
        for (const project of allProjects) {
            const client = clientMap.get(String(project.client));

            if (
                !client ||
                String(project.owner ?? user._id) !==
                String(client.owner ?? user._id)
            ) {
                throw new Error(
                    "Conflicting project ownership: " + project._id
                );
            }
        }

        const oldClients = allClients.filter(c => c.owner == null);
        const oldProjects = allProjects.filter(p => p.owner == null);

        return { oldClients, oldProjects };
    }

    function showPlan(plan) {
        console.log("Target account:", user.email);
        console.log("Target user ID:", String(user._id));
        console.log("Clients to migrate:", plan.oldClients.length);
        console.log("Projects to migrate:", plan.oldProjects.length);

        console.table(plan.oldClients.map(c => ({
            id: String(c._id),
            name: c.name
        })));

        console.table(plan.oldProjects.map(p => ({
            id: String(p._id),
            title: p.title
        })));
    }

    if (!apply) {
        showPlan(await inspect());
        console.log("Preview only. No records modified.");
        return;
    }

    await mongoose.connection.transaction(async function (session) {
        const plan = await inspect(session);
        showPlan(plan);

        if (!plan.oldClients.length && !plan.oldProjects.length) {
            console.log("Nothing to migrate.");
            return;
        }

        // Keep a private backup before modifying ownership
        const backupRoot = path.join(
            __dirname, "..", "migration-backups"
        );

        fs.mkdirSync(backupRoot, { recursive: true });

        const backupFolder = fs.mkdtempSync(
            path.join(backupRoot, "ownership-")
        );

        const EJSON = mongoose.mongo.BSON.EJSON;

        fs.writeFileSync(
            path.join(backupFolder, "records.json"),
            EJSON.stringify(plan, null, 2, { relaxed: false }),
            { flag: "wx" }
        );

        const clientResult = await clients.updateMany(
            { owner: null },
            { $set: { owner: user._id } },
            { session }
        );

        const projectResult = await projects.updateMany(
            { owner: null },
            { $set: { owner: user._id } },
            { session }
        );

        if (
            clientResult.modifiedCount !== plan.oldClients.length ||
            projectResult.modifiedCount !== plan.oldProjects.length
        ) {
            throw new Error("Migration counts do not match");
        }

        console.log("Backup saved:", backupFolder);
    });

    console.log("Ownership migration committed successfully.");
}

migrate()
    .catch(error => {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });