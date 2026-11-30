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
    // Disable prefetch because Supabase Transaction pool mode (port 6543) does not support prepared statements.
    globalForPostgres.postgresClient = postgres(connectionString, {
      prepare: false,
      max: 5,
      idle_timeout: 20,
      max_lifetime: 60 * 30,
      connect_timeout: 15,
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

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop) {
    const instance = getDb();
    const value = instance[prop as keyof typeof instance];
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
