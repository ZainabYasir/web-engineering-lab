import Link from "next/link";
import { register } from "./actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <section>
    <h1>Create an account</h1>
    {error === "invalid" && <p className="error" role="alert">Fill every field. Password: 8 characters or more.</p>}
    {error === "taken" && <p className="error" role="alert">That email is already registered.</p>}
    <form action={register}>
      <p className="span-all"><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" required /></p>
      <p className="span-all"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></p>
      <p className="span-all"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={256} required /></p>
      <button type="submit">Register</button>
    </form>
    <p>Already registered? <Link href="/login">Log in</Link></p>
  </section>;
}
