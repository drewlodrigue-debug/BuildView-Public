/**
 * Run this once to create the database tables.
 * Usage: npx tsx src/lib/migrate.ts
 */
import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

await client.executeMultiple(`
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    owner_email TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'trial',
    theme_color TEXT NOT NULL DEFAULT '#c49020',
    logo_url TEXT,
    cta_text TEXT NOT NULL DEFAULT 'Request a Free Quote',
    notify_email TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS wheels (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sku TEXT,
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    finish TEXT,
    diameter REAL NOT NULL,
    width REAL NOT NULL,
    offset INTEGER,
    bolt_pattern TEXT NOT NULL,
    price_each INTEGER,
    image_front_url TEXT NOT NULL,
    image_angle_url TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS builds (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    vehicle_year INTEGER NOT NULL,
    vehicle_make TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    vehicle_trim TEXT,
    wheel_id TEXT REFERENCES wheels(id) ON DELETE SET NULL,
    tire_size TEXT,
    original_photo_data_url TEXT,
    composite_photo_data_url TEXT,
    wheel_annotations TEXT,
    customer_email TEXT,
    customer_name TEXT,
    customer_phone TEXT,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_wheels_tenant ON wheels(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_builds_tenant ON builds(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_builds_status ON builds(status);
`);

console.log("✅ Database migrated successfully");
client.close();
