import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const DB_PATH = process.env.DATABASE_URL ?? "./buildview.db";

type DB = BetterSQLite3Database<typeof schema>;

// Singleton pattern — important for Next.js hot-reload in development
declare global {
  // eslint-disable-next-line no-var
  var __db: DB | undefined;
}

function createDb(): DB {
  const sqlite = new Database(DB_PATH);
  // Enable WAL mode for better concurrent read performance
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return drizzle(sqlite, { schema });
}

export const db: DB = globalThis.__db ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db;
}
