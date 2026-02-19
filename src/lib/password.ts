import { createHash, randomBytes, timingSafeEqual } from "crypto";

// Simple PBKDF2-based password hashing (no bcrypt native dep needed)
function pbkdf2Hash(password: string, salt: string): string {
  const { pbkdf2Sync } = require("crypto");
  const key = pbkdf2Sync(password, salt, 100_000, 64, "sha512");
  return key.toString("hex");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Hash(password, salt);
  return `${salt}:${hash}`;
}

export async function comparePassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  const attempt = pbkdf2Hash(password, salt);
  const attemptBuf = Buffer.from(attempt, "hex");
  const hashBuf = Buffer.from(hash, "hex");
  if (attemptBuf.length !== hashBuf.length) return false;
  return timingSafeEqual(attemptBuf, hashBuf);
}
