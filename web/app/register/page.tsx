import Link from "next/link";
import { register } from "../auth-actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <section>
    <h1>Create an account</h1>
    {error && <p className="error" role="alert">{error === "exists" ? "An account already uses that email." : "Enter a valid email and a password with at least 8 characters."}</p>}
    <form action={register}>
      <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={256} required />
      <button type="submit">Register</button>
    </form>
    <p>Already registered? <Link href="/login">Log in</Link></p>
  </section>;
}
