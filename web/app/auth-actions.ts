"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../db/client";
import { users } from "../db/schema";
import { createSession, deleteCurrentSession, hashPassword, verifyPassword } from "../lib/auth";

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function register(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 256) {
    redirect("/register?error=invalid");
  }
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) redirect("/register?error=exists");
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(users).values({ email, passwordHash }).returning({ id: users.id });
  await createSession(user.id);
  redirect("/account");
}

export async function login(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash))) redirect("/login?error=invalid");
  await createSession(user.id);
  redirect("/account");
}

export async function logout() {
  await deleteCurrentSession();
  redirect("/login?logged-out=1");
}
