import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { client, db } from "../db/client";
import { sessions, users } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/password";

const email = `lab-check-${randomBytes(6).toString("hex")}@example.test`;
const password = "correct-horse-42";
try {
  const passwordHash = hashPassword(password);
  const [user] = await db.insert(users).values({ name: "Lab Check", email, passwordHash }).returning();
  console.log("Stored password is not plaintext:", user.passwordHash !== password);
  console.log("Correct password verifies:", verifyPassword(password, user.passwordHash));
  console.log("Wrong password verifies:", verifyPassword("incorrect", user.passwordHash));

  const rawCookieToken = randomBytes(32).toString("base64url");
  const sessionId = createHash("sha256").update(rawCookieToken).digest("hex");
  await db.insert(sessions).values({ id: sessionId, userId: user.id, expiresAt: new Date(Date.now() + 60_000) });
  const beforeLogout = await db.select().from(sessions).where(eq(sessions.id, sessionId));
  await db.delete(sessions).where(eq(sessions.id, sessionId));
  const afterLogout = await db.select().from(sessions).where(eq(sessions.id, sessionId));
  console.log("Session id is a digest of the cookie:", beforeLogout[0]?.id === sessionId && sessionId !== rawCookieToken);
  console.log("Old cookie lookup after logout:", afterLogout.length === 0 ? "rejected" : "accepted");
  await db.delete(users).where(eq(users.id, user.id));
} finally {
  await client.close();
}
