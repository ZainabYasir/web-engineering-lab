import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import { logout } from "../auth-actions";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <section>
    <h1>Your account</h1>
    <p>You are signed in as <strong>{user.email}</strong>.</p>
    <form action={logout}><button type="submit">Log out</button></form>
  </section>;
}
