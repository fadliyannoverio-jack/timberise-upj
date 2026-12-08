import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

const globalForPostgres = globalThis as unknown as {
  pgPool?: Pool;
  drizzleDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function getPool(): Pool {
  if (!connectionString || connectionString.includes("[YOUR-PASSWORD]")) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi dengan password database Supabase pada file .env."
    );
  }

  if (!globalForPostgres.pgPool) {
    // node-postgres uses unnamed queries by default (compatible with Supavisor transaction mode port 6543)
    // and avoids the extended-query PARSE pipelining hangs seen with postgres.js v4.
    const pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 12000,
      query_timeout: 10000,
      allowExitOnIdle: true,
    });
    pool.on("error", (err) => {
      console.error("[drizzle] Idle pg pool error:", err.message);
    });
    globalForPostgres.pgPool = pool;
  }

  return globalForPostgres.pgPool;
}

function getDb() {
  if (!globalForPostgres.drizzleDb) {
    globalForPostgres.drizzleDb = drizzle(getPool(), { schema });
  }
  return globalForPostgres.drizzleDb;
}

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { code?: unknown; message?: unknown; cause?: unknown };
  const code = typeof record.code === "string" ? record.code : "";
  const msg = typeof record.message === "string" ? record.message : "";
  if (
    code === "ECONNRESET" ||
    code === "EPIPE" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    code === "57014" ||
    code === "08006" ||
    code === "08001"
  ) {
    return true;
  }
  if (
    /timeout|terminated|closed|ended|broken pipe|ECONNRESET|EPIPE|ETIMEDOUT|Connection terminated/i.test(
      msg
    )
  ) {
    return true;
  }
  if (record.cause && record.cause !== err) {
    return isTransientDbError(record.cause);
  }
  return false;
}

export async function withDbRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (err) {
    if (!isTransientDbError(err)) {
      throw err;
    }
    return await operation();
  }
}

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop) {
    const instance = getDb();
    const value = instance[prop as keyof typeof instance];
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
