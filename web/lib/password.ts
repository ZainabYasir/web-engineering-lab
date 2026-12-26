import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash || !/^[\da-f]{128}$/i.test(hash)) return false;
  const expected = Buffer.from(hash, "hex");
  const attempt = scryptSync(password, salt, expected.length);
  return attempt.length === expected.length && timingSafeEqual(attempt, expected);
}
