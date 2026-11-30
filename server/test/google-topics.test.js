const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const H = require("./helpers");
const { config } = require("../src/config/env");
const google = require("../src/services/google");
const { ensureDefaults, TOPIC_PACK_2 } = require("../src/services/defaults");
const { hashPassword } = require("../src/services/passwords");

let app;
const realVerifier = google.verifier;
const claims = (o = {}) => ({ sub: "g-1", email: "g.user@example.com", email_verified: true, name: "G User", ...o });
const useGoogle = (payload) => {
  config.google.clientId = "test-client-id.apps.googleusercontent.com";
  google.verifier = async (cred) => {
    if (cred === "bad-credential-bad-credential") throw new Error("invalid signature");
    return payload;
  };
};
const CRED = "x".repeat(40);

before(async () => {
  await H.setupDb("google");
  app = H.createApp();
});
after(async () => {
  google.verifier = realVerifier;
  config.google.clientId = "";
  await H.teardownDb();
});

test("google sign-in answers 501 when no client id is configured", async () => {
  config.google.clientId = "";
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 501);
  assert.equal(res.body.error.code, "GOOGLE_NOT_CONFIGURED");
});

test("an invalid Google credential is rejected", async () => {
  useGoogle(claims());
  const res = await H.request(app).post("/api/auth/google").send({ credential: "bad-credential-bad-credential" });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "GOOGLE_TOKEN_INVALID");
});

test("an unverified Google e-mail is rejected", async () => {
  useGoogle(claims({ email_verified: false }));
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "GOOGLE_EMAIL_UNVERIFIED");
});

test("first Google sign-in creates a verified candidate with no password and an httpOnly cookie", async () => {
  useGoogle(claims());
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.email, "g.user@example.com");
  assert.equal(res.body.user.role, "candidate");
  assert.equal(res.body.user.emailVerified, true);
  assert.match(res.headers["set-cookie"][0], /HttpOnly/i);
  const raw = await H.models.User.findOne({ email: "g.user@example.com" }).select("+passwordHash +googleId").lean();
  assert.equal(raw.googleId, "g-1");
  assert.equal(raw.passwordHash, undefined);
  assert.ok(!JSON.stringify(res.body).includes("g-1"));
  // second sign-in reuses the account
  const again = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(again.status, 200);
  assert.equal(await H.models.User.countDocuments({ email: "g.user@example.com" }), 1);
});

test("a Google-only account cannot be entered with any password", async () => {
  const res = await H.request(app).post("/api/auth/login").send({ email: "g.user@example.com", password: H.STRONG });
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, "INVALID_CREDENTIALS");
});

test("Google links to an existing verified password account", async () => {
  await H.models.User.updateOne({ email: "existing@example.com" }, { $setOnInsert: { name: "Ex", email: "existing@example.com", passwordHash: await hashPassword(H.STRONG), emailVerified: true } }, { upsert: true });
  useGoogle(claims({ sub: "g-2", email: "existing@example.com" }));
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  const login = await H.request(app).post("/api/auth/login").send({ email: "existing@example.com", password: H.STRONG });
  assert.equal(login.status, 200, "password still works on a verified account");
});

test("linking to an UNVERIFIED account removes the pre-registered password", async () => {
  await H.models.User.create({ name: "Squatter", email: "victim@example.com", passwordHash: await hashPassword(H.STRONG), emailVerified: false });
  useGoogle(claims({ sub: "g-3", email: "victim@example.com" }));
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 200);
  const login = await H.request(app).post("/api/auth/login").send({ email: "victim@example.com", password: H.STRONG });
  assert.equal(login.status, 401, "the squatter's password must no longer work");
});

test("a disabled account cannot sign in with Google", async () => {
  await H.models.User.updateOne({ email: "g.user@example.com" }, { $set: { isActive: false } });
  useGoogle(claims());
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED });
  assert.equal(res.status, 403);
});

test("extra fields are rejected by the Google endpoint schema", async () => {
  useGoogle(claims());
  const res = await H.request(app).post("/api/auth/google").send({ credential: CRED, role: "admin" });
  assert.equal(res.status, 400);
});

test("topic pack 2 is seeded once and not resurrected after an admin deletes a topic", async () => {
  const labels = (await H.models.JobRole.find({}).lean()).map((r) => r.label);
  for (const [label] of TOPIC_PACK_2) assert.ok(labels.includes(label), `${label} missing`);
  assert.ok(labels.includes("Python"));
  await H.models.JobRole.deleteOne({ key: "dbms" });
  await ensureDefaults();
  assert.equal(await H.models.JobRole.countDocuments({ key: "dbms" }), 0);
});
