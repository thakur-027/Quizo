import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

/**
 * PostgreSQL connection pool.
 * All DB queries should go through this pool instance.
 */
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432", 10),
  database: process.env.DB_NAME || "quizo",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  max: 10, // max pool connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on("error", (err) => {
  console.error("Unexpected DB pool error:", err);
});

export default pool;
