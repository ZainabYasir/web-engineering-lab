import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";

// Next builds use multiple processes. Give each build process its own empty database.
const building = process.env.NEXT_PHASE === "phase-production-build";
// Keep one connection across development hot reloads.
const store = globalThis as unknown as { pglite?: PGlite };
export const client = store.pglite ?? new PGlite(building ? undefined : "./data/pgdata");
store.pglite = client;
export const db = drizzle(client, { schema });
