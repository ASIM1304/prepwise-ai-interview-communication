const { OAuth2Client } = require("google-auth-library");
const { config } = require("../config/env");
const { badRequest, AppError } = require("../utils/AppError");

let client;

/**
 * Verifies a Google Identity Services ID token (the "credential" the browser
 * gets after the user picks an account). Signature, audience, issuer and expiry
 * are all checked by google-auth-library against Google's published keys.
 * Exposed on `module.exports.verifier` so tests can replace it - the real
 * network call is never made from the test-suite.
 */
async function verifyWithGoogle(credential) {
  client = client || new OAuth2Client(config.google.clientId);
  const ticket = await client.verifyIdToken({ idToken: credential, audience: config.google.clientId });
  return ticket.getPayload();
}

const exported = {
  verifier: verifyWithGoogle,
  isConfigured: () => !!config.google.clientId,
  /** Returns { sub, email, emailVerified, name } or throws an AppError. */
  async verifyCredential(credential) {
    if (!exported.isConfigured()) throw new AppError(501, "GOOGLE_NOT_CONFIGURED", "Google sign-in is not configured on this server.");
    let p;
    try {
      p = await exported.verifier(credential);
    } catch {
      throw badRequest("Google sign-in could not be verified. Please try again.", "GOOGLE_TOKEN_INVALID");
    }
    if (!p || !p.sub || !p.email) throw badRequest("Google did not return an e-mail address.", "GOOGLE_TOKEN_INVALID");
    if (!p.email_verified) throw badRequest("Your Google e-mail address is not verified.", "GOOGLE_EMAIL_UNVERIFIED");
    return { sub: String(p.sub), email: String(p.email).toLowerCase().trim(), emailVerified: true, name: String(p.name || p.email.split("@")[0]) };
  },
};

module.exports = exported;
