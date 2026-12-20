const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("../routes/authRoutes");
const clientRoutes = require("../routes/clientRoutes");
const projectRoutes = require("../routes/projectRoutes");
const { protect } = require("../middleware/authMiddleware");
const { errorHandler } = require("../utils/apiUtils");
const User = require("../models/User");
const Client = require("../models/Client");
const Project = require("../models/Project");
const RevokedToken = require("../models/RevokedToken");

const TEST_DATABASE_NAME = "clientflow_test";

function assertTestDatabaseName(databaseName) {
    if (databaseName !== TEST_DATABASE_NAME) {
        throw new Error(
            `Integration tests require the ${TEST_DATABASE_NAME} database.`
        );
    }
}

function parseTestMongoUri(source) {
    let url;

    try {
        url = new URL(source);
    } catch {
        throw new Error("TEST_MONGO_URI must be a valid MongoDB URI.");
    }

    if (!["mongodb:", "mongodb+srv:"].includes(url.protocol)) {
        throw new Error("TEST_MONGO_URI must be a MongoDB URI");
    }

    const databaseOverride = url.searchParams.get("dbName");
    if (databaseOverride && databaseOverride !== TEST_DATABASE_NAME) {
        throw new Error(
            `Integration tests require the ${TEST_DATABASE_NAME} database.`
        );
    }

    let databaseName;
    try {
        databaseName = decodeURIComponent(url.pathname.slice(1));
    } catch {
        throw new Error("TEST_MONGO_URI must contain a valid database name.");
    }
    assertTestDatabaseName(databaseName);
    url.pathname = `/${TEST_DATABASE_NAME}`;

    return { uri: url.toString(), databaseName };
}

test("integration URI guard only accepts the dedicated test database", () => {
    const parsed = parseTestMongoUri(
        "mongodb://127.0.0.1/clientflow_test"
    );

    assert.equal(parsed.databaseName, TEST_DATABASE_NAME);
    assert.throws(
        () => parseTestMongoUri("mongodb://127.0.0.1/clientflow"),
        /require the clientflow_test database/
    );
    assert.throws(
        () => parseTestMongoUri(
            "mongodb://127.0.0.1/clientflow_test?dbName=clientflow"
        ),
        /require the clientflow_test database/
    );
});

test("authenticated logout revokes its token and blank names are rejected", async (t) => {
    const testMongoUriValue = process.env.TEST_MONGO_URI;

    if (!testMongoUriValue) {
        t.skip("Set TEST_MONGO_URI to run isolated integration tests.");
        return;
    }

    const { uri, databaseName } = parseTestMongoUri(testMongoUriValue);
    assertTestDatabaseName(databaseName);
    process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");

    let connected = false;
    let server;
    let testEmail;
    try {
        try {
            await mongoose.connect(uri, {
                dbName: TEST_DATABASE_NAME,
                serverSelectionTimeoutMS: 5000
            });
            connected = true;
        } catch {
            throw new Error("Could not connect to the isolated TEST_MONGO_URI database.");
        }

        assertTestDatabaseName(mongoose.connection.db.databaseName);
        await Promise.all([
            User.init(),
            Client.init(),
            Project.init(),
            RevokedToken.init()
        ]);

        const app = express();
        app.use(express.json());
        app.use("/api/auth", authRoutes);
        app.use("/api/clients", protect, clientRoutes);
        app.use("/api/projects", protect, projectRoutes);
        app.use(errorHandler);

        server = await new Promise((resolve, reject) => {
            const listeningServer = app.listen(0, "127.0.0.1", () => {
                resolve(listeningServer);
            });
            listeningServer.once("error", reject);
        });

        const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        testEmail = `integration-${crypto.randomUUID()}@example.test`;
        const testPassword = crypto.randomBytes(24).toString("base64url") + "A1!";

        const blankRegistration = await fetch(`${baseUrl}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: " \t ",
                email: testEmail,
                password: testPassword
            })
        });
        assert.equal(blankRegistration.status, 400);

        const registration = await fetch(`${baseUrl}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Integration User",
                email: testEmail,
                password: testPassword
            })
        });
        assert.equal(registration.status, 201);
        const { token } = await registration.json();
        assert.equal(typeof token, "string");

        const authorization = { Authorization: `Bearer ${token}` };
        const blankClient = await fetch(`${baseUrl}/clients`, {
            method: "POST",
            headers: {
                ...authorization,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: " \t ",
                email: "client@example.test",
                phone: "+12345678901"
            })
        });
        assert.equal(blankClient.status, 400);

        const blankProject = await fetch(`${baseUrl}/projects`, {
            method: "POST",
            headers: {
                ...authorization,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: " \t " })
        });
        assert.equal(blankProject.status, 400);

        const sessionBeforeLogout = await fetch(`${baseUrl}/auth/me`, {
            headers: authorization
        });
        assert.equal(sessionBeforeLogout.status, 200);

        const logout = await fetch(`${baseUrl}/auth/logout`, {
            method: "POST",
            headers: authorization
        });
        assert.equal(logout.status, 204);

        const sessionAfterLogout = await fetch(`${baseUrl}/auth/me`, {
            headers: authorization
        });
        assert.equal(sessionAfterLogout.status, 401);
    } finally {
        try {
            if (server) {
                await new Promise((resolve, reject) => {
                    server.close(error => error ? reject(error) : resolve());
                });
            }
        } finally {
            if (connected) {
                try {
                    assertTestDatabaseName(
                        mongoose.connection.db.databaseName
                    );
                    if (testEmail) {
                        const testUser = await User.findOne({
                            email: testEmail
                        }).select("_id");

                        if (testUser) {
                            await Promise.all([
                                Project.deleteMany({
                                    owner: testUser._id
                                }),
                                Client.deleteMany({
                                    owner: testUser._id
                                }),
                                RevokedToken.deleteMany({
                                    user: testUser._id
                                })
                            ]);
                            await User.deleteOne({
                                _id: testUser._id,
                                email: testEmail
                            });
                        }
                    }
                } finally {
                    await mongoose.disconnect();
                }
            }
        }
    }
});
