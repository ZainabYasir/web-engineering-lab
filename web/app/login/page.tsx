import Link from "next/link";
import { login } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; "logged-out"?: string }> }) {
  const params = await searchParams;
  return <section>
    <h1>Log in</h1>
    {params.error && <p className="error" role="alert">Email or password is incorrect.</p>}
    {params["logged-out"] && <p>You are logged out. Your previous session cookie no longer works.</p>}
    <form action={login}>
      <p className="span-all"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></p>
      <p className="span-all"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></p>
      <button type="submit">Log in</button>
    </form>
    <p>New here? <Link href="/register">Create an account</Link></p>
  </section>;
}
