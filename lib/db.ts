import { Pool } from "@neondatabase/serverless";

let pool: Pool | undefined;

export function getPool() {
  const connectionString = process.env.NEON_DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("NEON_DATABASE_URL is not configured");
  }

  pool ??= new Pool({ connectionString });
  return pool;
}
