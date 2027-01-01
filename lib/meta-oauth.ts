import {createCipheriv, createHmac, randomBytes, timingSafeEqual} from "node:crypto";

export const META_CALLBACK_PATH = "/api/social/meta/callback";

export function metaRedirectUri() {
  const origin = process.env.NEXT_PUBLIC_APP_URL || "https://social-media-boost-ai.vercel.app";
  return new URL(META_CALLBACK_PATH, origin).toString();
}

export function signMetaState(payload: {packageId: string; sessionId: string; issuedAt: number; nonce: string}) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", requiredEnv("META_STATE_SECRET")).update(body).digest("base64url");
  return body + "." + signature;
}

export function verifyMetaState(state: string) {
  const [body, signature, extra] = state.split(".");
  if (!body || !signature || extra) throw new Error("Invalid OAuth state.");
  const expected = createHmac("sha256", requiredEnv("META_STATE_SECRET")).update(body).digest();
  const supplied = Buffer.from(signature, "base64url");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new Error("Invalid OAuth state signature.");
  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
    packageId?: unknown; sessionId?: unknown; issuedAt?: unknown; nonce?: unknown;
  };
  if (typeof payload.packageId !== "string" || typeof payload.sessionId !== "string" ||
      typeof payload.issuedAt !== "number" || typeof payload.nonce !== "string" ||
      Date.now() - payload.issuedAt > 10 * 60 * 1000 || payload.issuedAt > Date.now() + 60_000) {
    throw new Error("OAuth state expired or invalid.");
  }
  return {packageId: payload.packageId, sessionId: payload.sessionId};
}

export function encryptMetaToken(token: string) {
  const key = Buffer.from(requiredEnv("META_TOKEN_ENCRYPTION_KEY"), "base64");
  if (key.length !== 32) throw new Error("META_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [iv.toString("base64"), cipher.getAuthTag().toString("base64"), ciphertext.toString("base64")].join(".");
}


export function decryptMetaToken(value: string) {
  const parts = value.split(".");
  if (parts.length !== 3) throw new Error("Stored Meta token has an invalid format.");
  const key = Buffer.from(requiredEnv("META_TOKEN_ENCRYPTION_KEY"), "base64");
  if (key.length !== 32) throw new Error("META_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  const iv = Buffer.from(parts[0], "base64");
  const authTag = Buffer.from(parts[1], "base64");
  const ciphertext = Buffer.from(parts[2], "base64");
  if (iv.length !== 12 || authTag.length !== 16 || ciphertext.length === 0) throw new Error("Stored Meta token is incomplete.");
  const {createDecipheriv} = require("node:crypto") as typeof import("node:crypto");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

export function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}
