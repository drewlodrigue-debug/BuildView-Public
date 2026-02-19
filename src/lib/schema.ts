import { sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

// ── Tenants (shops) ────────────────────────────────────────────────────────────
export const tenants = sqliteTable("tenants", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  ownerEmail: text("owner_email").notNull(),
  plan: text("plan", { enum: ["trial", "starter", "pro"] })
    .notNull()
    .default("trial"),
  // Embed customization
  themeColor: text("theme_color").notNull().default("#c49020"),
  logoUrl: text("logo_url"),
  ctaText: text("cta_text").notNull().default("Request a Free Quote"),
  // Contact for quote emails
  notifyEmail: text("notify_email"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── Shop owner accounts ────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  // bcrypt hash stored here
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["owner", "staff"] })
    .notNull()
    .default("owner"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── Wheel inventory (per-tenant) ───────────────────────────────────────────────
export const wheels = sqliteTable("wheels", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  sku: text("sku"),
  brand: text("brand").notNull(),
  name: text("name").notNull(),
  finish: text("finish"),
  // Fitment
  diameter: real("diameter").notNull(), // inches
  width: real("width").notNull(), // inches
  offset: integer("offset"), // ET value
  boltPattern: text("bolt_pattern").notNull(), // e.g. "5x114.3"
  // Pricing
  priceEach: integer("price_each"), // cents
  // Assets — transparent-background PNGs
  imageFrontUrl: text("image_front_url").notNull(),
  imageAngleUrl: text("image_angle_url"),
  // Metadata
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── Customer builds ────────────────────────────────────────────────────────────
export const builds = sqliteTable("builds", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  // Vehicle selection
  vehicleYear: integer("vehicle_year").notNull(),
  vehicleMake: text("vehicle_make").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleTrim: text("vehicle_trim"),
  // Wheel selection
  wheelId: text("wheel_id").references(() => wheels.id, {
    onDelete: "set null",
  }),
  tireSize: text("tire_size"), // e.g. "245/40R18"
  // Images (stored as base64 data-URLs for SQLite MVP)
  originalPhotoDataUrl: text("original_photo_data_url"),
  compositePhotoDataUrl: text("composite_photo_data_url"),
  // Wheel annotation data saved from canvas
  wheelAnnotations: text("wheel_annotations"), // JSON string
  // Customer info (filled when requesting a quote)
  customerEmail: text("customer_email"),
  customerName: text("customer_name"),
  customerPhone: text("customer_phone"),
  notes: text("notes"),
  status: text("status", {
    enum: ["draft", "saved", "quote_requested", "quoted", "won"],
  })
    .notNull()
    .default("draft"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── Types inferred from schema ─────────────────────────────────────────────────
export type Tenant = typeof tenants.$inferSelect;
export type NewTenant = typeof tenants.$inferInsert;
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Wheel = typeof wheels.$inferSelect;
export type NewWheel = typeof wheels.$inferInsert;
export type Build = typeof builds.$inferSelect;
export type NewBuild = typeof builds.$inferInsert;
