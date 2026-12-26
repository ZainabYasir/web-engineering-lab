"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../db/client";
import { users } from "../../db/schema";
import { hashPassword } from "../../lib/password";

export async function register(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) redirect("/register?error=invalid");
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) redirect("/register?error=taken");
  await db.insert(users).values({ name, email, passwordHash: hashPassword(password) });
  redirect("/login");
}
