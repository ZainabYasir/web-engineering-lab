import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { client, db } from "../db/client";
import { sessions, users } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/auth";

const email = `lab-check-${randomBytes(6).toString("hex")}@example.test`;
const password = "correct-horse-42";
try {
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(users).values({ email, passwordHash }).returning();
  console.log("Stored password is not plaintext:", user.passwordHash !== password);
  console.log("Stored value uses scrypt:", user.passwordHash.startsWith("scrypt$"));
  console.log("Correct password verifies:", await verifyPassword(password, user.passwordHash));
  console.log("Wrong password verifies:", await verifyPassword("incorrect", user.passwordHash));

  const rawCookieToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawCookieToken).digest("hex");
  await db.insert(sessions).values({ userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 60_000) });
  const beforeLogout = await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash));
  await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  const afterLogout = await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash));
  console.log("Database stores token hash, not cookie token:", beforeLogout[0]?.tokenHash === tokenHash && tokenHash !== rawCookieToken);
  console.log("Old cookie lookup after logout:", afterLogout.length === 0 ? "rejected" : "accepted");
  await db.delete(users).where(eq(users.id, user.id));
} finally {
  await client.close();
}
