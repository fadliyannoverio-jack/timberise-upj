import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

const globalForPostgres = globalThis as unknown as {
  postgresClient?: ReturnType<typeof postgres>;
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
    });
  }

  return globalForPostgres.postgresClient;
}

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop) {
    const instance = drizzle(getClient(), { schema });
    const value = instance[prop as keyof typeof instance];
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
