"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../db/client";
import { users } from "../../db/schema";
import { verifyPassword } from "../../lib/password";
import { createSession } from "../../lib/session";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) redirect("/login?error=1");
  await createSession(user.id);
  redirect("/account");
}
