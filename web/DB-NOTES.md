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
