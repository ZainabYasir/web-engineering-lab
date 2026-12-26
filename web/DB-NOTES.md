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

The `users` table stores a name, unique email, and salted `scrypt` password hash. `sessions` stores a SHA-256 digest of a random cookie token, the owning user, and an expiry. The original tables migration `0002_moaning_living_mummy.sql` and the manual-alignment migration `0003_auth_manual.sql` were applied successfully.

`scripts/hash.mts` printed different hashes for the same sample password, accepted the correct text, and rejected the wrong text. `scripts/auth-check.mts` confirmed that the stored value is not plaintext, the correct password verifies, the wrong password fails, the session id is a digest of the cookie, and lookup of the old cookie after logout is rejected. Its temporary user and session were deleted. `scripts/show-users.mts` found zero open sessions afterward.

Cookies use `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure`, and a one-day max age. Logout deletes the matching database session and clears the browser cookie, so copying the old cookie back cannot restore access. Expired sessions are rejected during lookup.

### Session or JWT comparison

| Question | Database session (implemented) | JWT (demonstrated in `scripts/jwt.mts`) |
| --- | --- | --- |
| Where is login state kept? | In the `sessions` table; the browser holds a random opaque token. | In signed claims carried by the token. |
| How is a request checked? | Hash the cookie token and find an unexpired row. | Verify the signature and claims such as `exp`. |
| How does logout take effect? | Delete the row and clear the cookie; the old token is rejected on the next lookup. | A self-contained JWT remains valid until expiry unless the server adds a revocation list or rotates keys. |
| What is the main tradeoff? | The server does a database lookup, and can revoke sessions immediately. | Verification can avoid a session lookup, but immediate revocation needs extra server state. |

Running `npx tsx scripts/jwt.mts` prints readable claims, accepts the original HS256 token, and rejects a role-forged token and an expired token. The hard-coded key is for this local teaching example only. The four Session or JWT answers and OAuth/passkey answers are in the repository's `AUTH-NOTES.md`.