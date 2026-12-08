import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

const globalForPostgres = globalThis as unknown as {
  postgresClient?: ReturnType<typeof postgres>;
  drizzleDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function getClient() {
  if (!connectionString || connectionString.includes("[YOUR-PASSWORD]")) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi dengan password database Supabase pada file .env."
    );
  }

  if (!globalForPostgres.postgresClient) {
    // Serverless-safe settings for Supavisor transaction mode (port 6543):
    // - prepare: false required by Supavisor transaction mode
    // - ssl: "require" matches Supabase TLS and avoids plaintext fallback delays
    // - small pool (max: 3) + short idle_timeout avoid stale sockets across Vercel freezes
    // - query_timeout prevents hung Supavisor sockets from blocking SSR for 2 minutes
    globalForPostgres.postgresClient = postgres(connectionString, {
      prepare: false,
      ssl: "require",
      max: 3,
      idle_timeout: 10,
      max_lifetime: 60 * 5,
      connect_timeout: 15,
      query_timeout: 12,
      queue_timeout: 12,
      cancel_timeout: 3,
      fetch_types: false,
      unref_sockets: true,
    });
  }

  return globalForPostgres.postgresClient;
}

function getDb() {
  if (!globalForPostgres.drizzleDb) {
    globalForPostgres.drizzleDb = drizzle(getClient(), { schema });
  }
  return globalForPostgres.drizzleDb;
}

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { code?: unknown; message?: unknown; cause?: unknown };
  const code = typeof record.code === "string" ? record.code : "";
  const msg = typeof record.message === "string" ? record.message : "";
  if (
    code === "QUERY_TIMEOUT" ||
    code === "QUEUE_TIMEOUT" ||
    code === "CONNECT_TIMEOUT" ||
    code === "CONNECTION_CLOSED" ||
    code === "CONNECTION_ENDED" ||
    code === "CONNECTION_DESTROYED" ||
    code === "ECONNRESET" ||
    code === "EPIPE" ||
    code === "ETIMEDOUT" ||
    code === "57014" ||
    code === "08006"
  ) {
    return true;
  }
  if (
    /timeout|closed|ended|destroyed|broken pipe|ECONNRESET|EPIPE|ETIMEDOUT/i.test(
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
