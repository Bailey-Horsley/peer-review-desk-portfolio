import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const processState = globalThis as typeof globalThis & { reviewDeskPool?: Pool };

export function database() {
  if (!processState.reviewDeskPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is required.");
    processState.reviewDeskPool = new Pool({ connectionString, max: 5 });
  }
  return drizzle(processState.reviewDeskPool);
}
