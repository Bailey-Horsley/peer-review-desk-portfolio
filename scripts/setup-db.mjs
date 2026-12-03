import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before running database setup.");
}

const version = "001_initial";
const sql = await readFile(new URL("../db/001_initial.sql", import.meta.url), "utf8");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(717410183)");
    await client.query(
      "CREATE TABLE IF NOT EXISTS review_desk_migrations (version text PRIMARY KEY)",
    );
    const existing = await client.query(
      "SELECT version FROM review_desk_migrations WHERE version = $1", [version],
    );
    if (existing.rowCount === 0) {
      await client.query(sql);
      await client.query("INSERT INTO review_desk_migrations (version) VALUES ($1)", [version]);
    }
    await client.query("COMMIT");
    console.log("Peer Review Desk database is ready.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
