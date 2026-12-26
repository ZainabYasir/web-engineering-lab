# Lab 09: Database Notes

## Constraints

- `bookings_slot_id_slots_id_fk` rejects slot 999 because every booking must reference an existing slot.
- `one_booking_per_student` rejects Ali's second Friday booking so one student cannot reserve the same slot twice.
- `capacity_positive` rejects capacity 0 so every office-hour slot has at least one seat.

Observed by running `scripts/break-rules.mts`: slot 999 was rejected by the foreign key, and capacity 0 was rejected by `capacity_positive`. The Friday Ali insert and duplicate were both rejected by `one_booking_per_student` because the existing database already contained Ali's Friday booking.

## Transaction

Observed by running `scripts/book.mts`: the Wednesday transaction failed on Bilal's slot 999, and the follow-up count was 0. PostgreSQL rolled back Hina and Zara with Bilal. Monday was already full before this run, so all three sample bookings were refused as full.

## EXPLAIN ANALYZE

Both plans were captured from `scripts/explain.mts` with 20,000 feedback rows. The index was dropped for the first run and restored for the second.

### Before feedback_name_idx

Plan: `Seq Scan`; rows removed by filter: 19,999. Execution time: 11.565 ms.

### After feedback_name_idx

Plan: `Index Scan using feedback_name_idx`. Execution time: 2.099 ms.

## N+1 query comparison

Observed from `scripts/n-plus-one.mts`: the loop used 6 queries (one for slots plus one for each slot's bookings); the relational query loaded slots and bookings in 1 query.

## Local run status

`drizzle-kit migrate` completed successfully. Node.js initially failed in `os.userInfo()` with `uv_os_get_passwd returned ENOMEM`; the commands were then run with a temporary process-local shim that supplied the existing Windows username and profile path. PGlite scripts now close their client on completion so the database is released between runs.

## Lab 10: Authentication

The `users` table stores a unique email and a salted `scrypt` password hash. `sessions` stores a SHA-256 digest of a random cookie token, the owning user, and an expiry. The migration `0002_moaning_living_mummy.sql` was applied successfully.

`scripts/auth-check.mts` printed: stored password is not plaintext; stored value uses scrypt; the correct password verifies; the wrong password does not; the database stores a token hash; and an old token lookup after logout is rejected. Its temporary user and session were deleted.

Cookies use `HttpOnly`, `SameSite=Lax`, `Path=/`, and a seven-day expiry. `Secure` is enabled in production. Logout deletes the matching database session and clears the browser cookie, so copying the old cookie back cannot restore access. Expired sessions are rejected during lookup.

### Session or JWT comparison

| Question | Database session (implemented) | JWT (demonstrated in `scripts/jwt.mts`) |
| --- | --- | --- |
| Where is login state kept? | In the `sessions` table; the browser holds a random opaque token. | In signed claims carried by the token. |
| How is a request checked? | Hash the cookie token and find an unexpired row. | Verify the signature and claims such as `exp`. |
| How does logout take effect? | Delete the row and clear the cookie; the old token is rejected on the next lookup. | A self-contained JWT remains valid until expiry unless the server adds a revocation list or rotates keys. |
| What is the main tradeoff? | The server does a database lookup, and can revoke sessions immediately. | Verification can avoid a session lookup, but immediate revocation needs extra server state. |

Running `npx tsx scripts/jwt.mts` creates a short-lived HS256 demonstration token, accepts it, and rejects a tampered signature. The hard-coded key is for this local teaching example only.

### Review questions

1. **Why hash passwords instead of storing them as text?** A one-way, salted password hash lets the server verify a submitted password without retaining the original password. A database leak therefore does not directly reveal account passwords.
2. **Why use a salt and a password hashing function?** A unique salt makes equal passwords produce different stored values and prevents reuse of precomputed hash tables. `scrypt` is deliberately costly to slow guessing.
3. **What is the difference between a session and a JWT?** A session keeps authoritative login state on the server and gives the browser an opaque identifier. A JWT carries signed claims in the token and is checked cryptographically.
4. **Why use HttpOnly and what makes logout invalidate the old cookie?** `HttpOnly` blocks page scripts from reading the cookie. Logout removes the server-side session row and clears the cookie; the database lookup rejects a replay of the old value.
