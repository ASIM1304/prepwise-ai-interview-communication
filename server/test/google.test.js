const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const H = require("./helpers");
const { config } = require("../src/config/env");
const google = require("../src/services/google");
const { TOPIC_PACK_2 } = require("../src/services/defaults");
const { hashPassword } = require("../src/services/passwords");

let app;
const realVerifier = google.verifier;
let payload;
const CRED = "x".repeat(40);

before(async () => {
  config.google.clientId = "test-client-id.apps.googleusercontent.com";
  await H.setupDb("google");
  app = H.createApp();
});
after(async () => {
  google.verifier = realVerifier;
  config.google.clientId = "";
  await H.teardownDb();
});
beforeEach(() => {
  payload = { sub: "g-123", email: "New.Person@Example.com", email_verified: true, name: "New Person" };
  google.verifier = async () => payload;
});

test("google sign-in creates a verified candidate and a session cookie", async () => {
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.email, "new.person@example.com");
  assert.equal(res.body.user.role, "candidate");
  assert.equal(res.body.user.emailVerified, true);
  assert.match(res.headers["set-cookie"][0], /HttpOnly/i);
  assert.ok(!JSON.stringify(res.body).includes("googleId"));
});

test("signing in again reuses the same account", async () => {
  await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(await H.models.User.countDocuments({ email: "new.person@example.com" }), 1);
});

test("google-only accounts cannot sign in with a password", async () => {
  const res = await H.request(app).post("/api/auth/login").send({ email: "new.person@example.com", password: H.STRONG });
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, "INVALID_CREDENTIALS");
});

test("rejects unverified Google e-mail and invalid tokens", async () => {
  payload.email_verified = false;
  let res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "GOOGLE_EMAIL_UNVERIFIED");
  google.verifier = async () => {
    throw new Error("bad signature");
  };
  res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "GOOGLE_TOKEN_INVALID");
});

test("links to an existing verified password account and keeps its password", async () => {
  await H.registerCandidate(app, { email: "linked@example.com" });
  await H.models.User.updateOne({ email: "linked@example.com" }, { $set: { emailVerified: true } });
  payload = { sub: "g-456", email: "linked@example.com", email_verified: true, name: "Linked" };
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  const login = await H.request(app).post("/api/auth/login").send({ email: "linked@example.com", password: H.STRONG });
  assert.equal(login.status, 200);
});

test("linking an UNVERIFIED password account removes the pre-registered password", async () => {
  await H.models.User.create({ name: "Victim", email: "victim@example.com", passwordHash: await hashPassword(H.STRONG), emailVerified: false });
  payload = { sub: "g-789", email: "victim@example.com", email_verified: true, name: "Victim" };
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  const login = await H.request(app).post("/api/auth/login").send({ email: "victim@example.com", password: H.STRONG });
  assert.equal(login.status, 401);
});

test("disabled accounts are refused", async () => {
  await H.models.User.updateOne({ email: "new.person@example.com" }, { $set: { isActive: false } });
  payload = { sub: "g-123", email: "new.person@example.com", email_verified: true, name: "New Person" };
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 403);
});

test("endpoint reports not-configured when no client id is set", async () => {
  const keep = config.google.clientId;
  config.google.clientId = "";
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  config.google.clientId = keep;
  assert.equal(res.status, 501);
});

test("topic pack: new topics are seeded once and stay deleted", async () => {
  const keys = TOPIC_PACK_2.map(([l]) => l);
  const have = (await H.models.JobRole.find({ label: { $in: keys } })).map((r) => r.label);
  assert.deepEqual(have.sort(), [...keys].sort());
  await H.models.JobRole.deleteOne({ label: "DBMS" });
  await require("../src/services/defaults").ensureDefaults();
  assert.equal(await H.models.JobRole.countDocuments({ label: "DBMS" }), 0);
});
