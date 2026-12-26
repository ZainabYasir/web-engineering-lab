# Lab 10: Authentication Notes

## Session or JWT?

| Question | Session | JWT |
| --- | --- | --- |
| Where are the user details kept? | In the server database, in the user row linked to the session row. The browser has an opaque ticket. | In the token's signed payload as claims. |
| Is the database checked on every request? | Yes. The app hashes the cookie ticket and checks for a matching, unexpired session. | No. The server can verify the signature and expiry without a database lookup. |
| Can the server log a user out at once? | Yes. Delete the session row; replaying that cookie no longer works. | Usually not by itself. The token remains valid until expiry unless the app also keeps revocation state or rotates signing keys. |
| What can someone read from the ticket? | The session cookie is a random opaque value and does not reveal the user details. | Anyone holding the token can decode and read its payload; signing protects integrity, not secrecy. |

## OAuth, OIDC, and passkeys

- **(a) Does our app see your Google password?** No. You enter it on Google's sign-in page, and Google returns an identity result to the app.
- **(b) What is the ID token for?** It carries signed claims that let the app verify the user's identity and sign-in information.
- **(c) What does `state` protect against?** It binds the OAuth callback to the sign-in attempt the app started, helping prevent cross-site request forgery and response mix-ups.
- **(d) Why is a passkey hard to steal with a fake website?** The private key stays on the user's device and the browser only uses it for the registered website origin, so a lookalike site cannot obtain the secret or use it to sign in as that site.

## Cookie check

The session cookie is named `session`. It is `HttpOnly` so page JavaScript cannot read it, `Secure` so it is sent over HTTPS (browsers allow secure cookies on localhost), and `SameSite=Lax` to limit cross-site form submission. It lasts one day. Logging out deletes its matching database row and clears the cookie.

The local session check in `web/scripts/auth-check.mts` confirms that replaying the old cookie value after its database row is deleted is rejected. To inspect the browser cookie directly, run the app locally, sign in with a lab-only account, and check DevTools Application → Cookies; `document.cookie` should not include `session`.
