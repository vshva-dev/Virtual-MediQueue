import assert from "node:assert/strict";
import { once } from "node:events";
import { test, before, after } from "node:test";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017";
process.env.ACCESS_TOKEN_SECRET = "access-regression-test";
process.env.REFRESH_TOKEN_SECRET = "refresh-regression-test";

const { buildApp } = await import("../src/app.js");
const { Appointment } = await import("../src/models/appointment.model.js");
const { Doctor } = await import("../src/models/doctor.model.js");
const { User } = await import("../src/models/user.model.js");
const { signAccessToken, signRefreshToken } = await import("../src/utils/jwt.js");

const doctorId = "000000000000000000000001";
const ownerId = "000000000000000000000002";
const patientId = "000000000000000000000003";
const otherPatientId = "000000000000000000000004";
const appointmentId = "000000000000000000000005";
let server;
let baseUrl;

before(async () => {
    server = buildApp().listen(0, "127.0.0.1");
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
    const closed = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closed;
});

const request = (path, { userId, refreshToken, body, method = "GET" } = {}) => {
    const headers = {};
    if (userId) headers.Authorization = `Bearer ${signAccessToken({ sub: userId })}`;
    if (refreshToken) headers.Cookie = `refreshToken=${refreshToken}`;
    if (body) headers["Content-Type"] = "application/json";
    return fetch(baseUrl + path, { method, headers, body: JSON.stringify(body) });
};

test("public doctor details identify the signed-in owner", async (t) => {
    t.mock.method(Doctor, "findById", () => ({
        lean: async () => ({ _id: doctorId, userId: ownerId }),
    }));
    const path = `/doctors/${doctorId}`;

    const owner = await request(path, { userId: ownerId });
    assert.equal(owner.status, 200);
    assert.equal((await owner.json()).data.doctor.isOwner, true);

    const visitor = await request(path);
    assert.equal(visitor.status, 200);
    assert.equal((await visitor.json()).data.doctor.isOwner, false);
});

test("only the profile owner can save valid availability windows", async (t) => {
    const availability = [
        { day: "Monday", start: "09:00", end: "12:00" },
        { day: "Monday", start: "13:00", end: "17:00" },
    ];
    const update = t.mock.method(Doctor, "findOneAndUpdate", async (filter, changes) => {
        assert.equal(filter._id, doctorId);
        assert.deepEqual(changes, { $set: { availability } });
        return filter.userId === ownerId ? { availability } : null;
    });
    t.mock.method(Doctor, "exists", async () => true);
    const path = `/doctors/${doctorId}/availability`;

    assert.equal((await request(path, { method: "PATCH", body: { availability } })).status, 401);
    for (const invalid of [[], [{ day: "Monday", start: "17:00", end: "09:00" }]]) {
        const response = await request(path, {
            userId: ownerId, method: "PATCH", body: { availability: invalid },
        });
        assert.equal(response.status, 400);
    }
    assert.equal(update.mock.callCount(), 0);

    const patient = await request(path, {
        userId: patientId, method: "PATCH", body: { availability },
    });
    assert.equal(patient.status, 403);

    const owner = await request(path, {
        userId: ownerId, method: "PATCH", body: { availability, fullname: "Ignored" },
    });
    assert.equal(owner.status, 200);
    assert.deepEqual((await owner.json()).data.availability, availability);
});

test("patients only receive their own personal details in a queue", async (t) => {
    const own = { _id: appointmentId, bookedBy: patientId, queueNumber: 1, status: "Pending" };
    const other = {
        _id: "000000000000000000000006",
        bookedBy: otherPatientId,
        queueNumber: 2,
        status: "CheckedIn",
        patientName: "Test Patient",
        contact: "1111111111",
        age: 28,
    };
    t.mock.method(Doctor, "findById", async () => ({ userId: ownerId }));
    t.mock.method(Appointment, "exists", async () => true);
    t.mock.method(Appointment, "find", () => ({
        sort: () => ({ lean: async () => [own, other] }),
    }));
    const path = `/appointments/queue/${doctorId}`;

    const patient = await request(path, { userId: patientId });
    assert.equal(patient.status, 200);
    assert.deepEqual((await patient.json()).data.appointments, [
        own,
        { _id: other._id, queueNumber: 2, status: "CheckedIn" },
    ]);

    const owner = await request(path, { userId: ownerId });
    assert.equal(owner.status, 200);
    assert.deepEqual((await owner.json()).data.appointments, [own, other]);
});

test("booking checks all windows, rejects empty age and reports duplicate inserts", async (t) => {
    const now = new Date();
    const day = now.toLocaleString("en-US", { weekday: "long" });
    const currentTime = now.toTimeString().slice(0, 5);
    const firstSlot = currentTime <= "12:00"
        ? { start: "13:00", end: "14:00" }
        : { start: "10:00", end: "11:00" };
    t.mock.method(Doctor, "findById", async () => ({
        availability: [{ day, ...firstSlot }, { day, start: "00:00", end: "23:59" }],
    }));
    t.mock.method(Appointment, "findOne", async () => null);
    const create = t.mock.method(Appointment, "create", async () => {
        throw Object.assign(new Error("duplicate"), { code: 11000, keyPattern: { bookingDay: 1 } });
    });

    const booking = { doctorId, patientName: "Test Patient", gender: "Other", contact: "1111111111" };
    const book = (age) => request("/appointments/book", {
        userId: patientId, method: "POST", body: { ...booking, age },
    });
    assert.equal((await book("")).status, 400);
    assert.equal(create.mock.callCount(), 0);
    assert.equal((await book(0)).status, 409);
    assert.equal(create.mock.callCount(), 1);
});

test("terminal appointments cannot be reopened", async (t) => {
    t.mock.method(Appointment, "findById", async () => ({
        doctorId, bookedBy: patientId, status: "Completed",
    }));
    t.mock.method(Doctor, "findById", async () => ({ userId: ownerId }));
    t.mock.method(Appointment, "findOneAndUpdate", async (filter) => {
        assert.deepEqual(filter.status.$in, ["Pending"]);
        return null;
    });

    const response = await request(`/appointments/${appointmentId}/status`, {
        userId: ownerId, method: "PATCH", body: { status: "CheckedIn" },
    });
    assert.equal(response.status, 409);
});

test("a refresh token is consumed once even by concurrent requests", async (t) => {
    const token = signRefreshToken({ sub: patientId, role: "patient" });
    let currentToken = token;
    t.mock.method(User, "findById", async () => ({ _id: patientId, role: "patient" }));
    t.mock.method(User, "updateOne", async (filter, update) => {
        if (filter.refreshToken !== currentToken) return { matchedCount: 0 };
        currentToken = update.$set.refreshToken;
        return { matchedCount: 1 };
    });

    const sendRefresh = () => request("/auth/refresh", { refreshToken: token, method: "POST" });
    const responses = await Promise.all([sendRefresh(), sendRefresh()]);
    assert.deepEqual(responses.map((response) => response.status).sort(), [200, 401]);
    const success = responses.find((response) => response.ok);
    assert.notEqual((await success.json()).data.refreshToken, token);
});
