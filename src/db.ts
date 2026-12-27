import { Pool } from "pg";

let pool: Pool | undefined;

/** Created on first use, so importing this module does not require DATABASE_URL. */
export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is required");
    pool = new Pool({ connectionString });
    // Without a listener, a dropped idle connection would crash the process.
    pool.on("error", (error) => console.error("Idle database connection failed", error));
  }
  return pool;
}
