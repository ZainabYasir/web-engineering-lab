
# AI Usage Declaration
## Web Engineering Lab 08

### AI Tool Used

ChatGPT

### AI Assistance

AI assistance was used for:

- Understanding API design and HTTP methods.
- Generating the GET Route Handler.
- Implementing offset and cursor pagination.
- Generating the POST Route Handler.
- Implementing input validation.
- Implementing idempotency using a Map.
- Preparing API documentation and test cases.

### Work Reviewed

I reviewed:

- HTTP methods and status codes.
- Query parameter validation.
- JSON input validation.
- Pagination logic.
- Idempotency behavior.
- Error response structure.

### Rejected Suggestions

No AI-generated suggestions were intentionally rejected.

### Final Verification

I will run the application, test the API endpoints, inspect responses, and verify that the existing Lab 7 feedback page still works.

## Web Engineering Lab 09

### AI Tool Used

ChatGPT

### AI Assistance

AI assistance was used to review the Drizzle schema, database client, migrations, seed and demonstration scripts, transaction helper, N+1 query comparison, and database-backed Office Hours page against the lab instructions. It also helped prepare the database notes.

### Work Reviewed

I reviewed the table relationships and constraints, transaction behavior, feedback index, query loading strategy, and page output. Node.js initially failed in `os.userInfo()` with `uv_os_get_passwd returned ENOMEM`; I then ran the migration and demonstration scripts using a temporary process-local compatibility shim.

### Rejected Suggestions

No AI-generated suggestions were intentionally rejected.

### Final Verification

The migration and TypeScript demonstration scripts ran; their observed results are recorded in `web/DB-NOTES.md`.

## Web Engineering Lab 10

### AI Tool Used

ChatGPT

### AI Assistance

AI assistance was used to align the users and sessions tables with the lab manual, create and apply their migration, implement salted scrypt password hashing, add registration and login Server Actions, protect `/account`, set and revoke session cookies, write the password and JWT demonstrations, and draft the Session or JWT and OAuth/passkey answers.

### Work Reviewed

I reviewed that password plaintext is not stored, passwords are verified against scrypt hashes, session tokens are stored as SHA-256 digests, expired sessions are rejected, cookie flags are set, and logout removes the server-side session.

### Rejected Suggestions

No AI-generated suggestions were intentionally rejected.

### Final Verification

The Lab 10 migrations were applied. `web/scripts/hash.mts` demonstrates unique salted hashes and password verification; `web/scripts/show-users.mts` inspects saved hashes; `web/scripts/auth-check.mts` checks password storage and session revocation; and `web/scripts/jwt.mts` demonstrates readable claims, a forged role, and expiry. Notes and answers are recorded in `AUTH-NOTES.md` and `web/DB-NOTES.md`.
