import { createHmac, timingSafeEqual } from "node:crypto";

const SESSION_TTL_SECONDS = 8 * 60 * 60;

function signTimestamp(timestamp: string, password: string) {
  return createHmac("sha256", password).update(`admin:${timestamp}`).digest("base64url");
}

export function isAdminPasswordValid(candidate: string, expected: string) {
  if (!expected) return false;
  const candidateBytes = Buffer.from(candidate);
  const expectedBytes = Buffer.from(expected);
  return candidateBytes.length === expectedBytes.length && timingSafeEqual(candidateBytes, expectedBytes);
}

export function createAdminSessionToken(password: string, now = Date.now()) {
  const timestamp = String(Math.floor(now / 1000));
  return `${timestamp}.${signTimestamp(timestamp, password)}`;
}

export function isAdminSessionValid(token: string | undefined, password: string | undefined, now = Date.now()) {
  if (!token || !password) return false;

  const [timestamp, signature, ...extra] = token.split(".");
  if (!timestamp || !signature || extra.length > 0 || !/^\d+$/.test(timestamp)) return false;

  const issuedAt = Number(timestamp);
  const nowSeconds = Math.floor(now / 1000);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > nowSeconds || nowSeconds - issuedAt > SESSION_TTL_SECONDS) {
    return false;
  }

  const expected = Buffer.from(signTimestamp(timestamp, password), "base64url");
  const provided = Buffer.from(signature, "base64url");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}
