/**
 * Seeds a demo shop with sample wheel inventory.
 * Usage: npm run db:seed
 */
import { createClient } from "@libsql/client";
import { randomUUID } from "crypto";
import { randomBytes, pbkdf2Sync } from "crypto";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = pbkdf2Sync(password, salt, 100_000, 64, "sha512");
  return `${salt}:${key.toString("hex")}`;
}

const tenantId = randomUUID();
const userId = randomUUID();
const SLUG = "demo-shop";

// Idempotent — skip if demo shop already exists
const existing = await client.execute({
  sql: "SELECT id FROM tenants WHERE slug = ?",
  args: [SLUG],
});
if (existing.rows.length > 0) {
  console.log("Demo shop already seeded. Skipping.");
  client.close();
  process.exit(0);
}

await client.execute({
  sql: `INSERT INTO tenants (id, slug, name, owner_email, plan, theme_color, cta_text, notify_email)
        VALUES (?, ?, ?, ?, 'starter', '#c49020', 'Get a Free Quote', ?)`,
  args: [tenantId, SLUG, "Demo Wheel Shop", "owner@demoshop.com", "owner@demoshop.com"],
});

await client.execute({
  sql: `INSERT INTO users (id, tenant_id, email, name, password_hash, role)
        VALUES (?, ?, ?, ?, ?, 'owner')`,
  args: [userId, tenantId, "owner@demoshop.com", "Shop Owner", hashPassword("password123")],
});

const sampleWheels = [
  {
    brand: "Vossen", name: "HF-5", finish: "Gloss Black", diameter: 20, width: 9,
    offset: 35, boltPattern: "5x114.3", priceEach: 39900,
    imageFrontUrl: "https://placehold.co/600x600/1a1a1a/ffffff?text=Vossen+HF-5",
    imageAngleUrl: "https://placehold.co/600x600/1a1a1a/ffffff?text=HF-5+Angle",
  },
  {
    brand: "Vossen", name: "HF-5", finish: "Silver Polished", diameter: 20, width: 9,
    offset: 35, boltPattern: "5x114.3", priceEach: 42900,
    imageFrontUrl: "https://placehold.co/600x600/cccccc/333333?text=Vossen+HF-5+Silver",
    imageAngleUrl: "https://placehold.co/600x600/cccccc/333333?text=HF-5+Silver+Angle",
  },
  {
    brand: "Work Wheels", name: "Emotion CR Kiwami", finish: "Matt Black", diameter: 19, width: 8.5,
    offset: 38, boltPattern: "5x114.3", priceEach: 55000,
    imageFrontUrl: "https://placehold.co/600x600/222222/ffffff?text=Work+CR+Kiwami",
    imageAngleUrl: null,
  },
  {
    brand: "BBS", name: "CH-R", finish: "Satin Black", diameter: 19, width: 8.5,
    offset: 40, boltPattern: "5x120", priceEach: 48500,
    imageFrontUrl: "https://placehold.co/600x600/2d2d2d/888888?text=BBS+CH-R",
    imageAngleUrl: "https://placehold.co/600x600/2d2d2d/888888?text=BBS+CH-R+Angle",
  },
  {
    brand: "BBS", name: "RI-D", finish: "Diamond Silver", diameter: 18, width: 8,
    offset: 42, boltPattern: "5x120", priceEach: 38900,
    imageFrontUrl: "https://placehold.co/600x600/d4d4d4/222222?text=BBS+RI-D",
    imageAngleUrl: null,
  },
  {
    brand: "Enkei", name: "TSP6", finish: "Matte Dark Gunmetal", diameter: 18, width: 9,
    offset: 35, boltPattern: "5x114.3", priceEach: 24900,
    imageFrontUrl: "https://placehold.co/600x600/444444/ffffff?text=Enkei+TSP6",
    imageAngleUrl: "https://placehold.co/600x600/444444/ffffff?text=TSP6+Angle",
  },
  {
    brand: "OZ Racing", name: "Leggera HLT", finish: "Gloss Race Silver", diameter: 20, width: 8.5,
    offset: 42, boltPattern: "5x120", priceEach: 51500,
    imageFrontUrl: "https://placehold.co/600x600/aaaaaa/222222?text=OZ+Leggera",
    imageAngleUrl: null,
  },
  {
    brand: "Rotiform", name: "RSE", finish: "Matte Anthracite", diameter: 19, width: 8.5,
    offset: 35, boltPattern: "5x114.3", priceEach: 44000,
    imageFrontUrl: "https://placehold.co/600x600/333333/bbbbbb?text=Rotiform+RSE",
    imageAngleUrl: "https://placehold.co/600x600/333333/bbbbbb?text=RSE+Angle",
  },
];

for (const w of sampleWheels) {
  await client.execute({
    sql: `INSERT INTO wheels (id, tenant_id, brand, name, finish, diameter, width, offset, bolt_pattern, price_each, image_front_url, image_angle_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      randomUUID(), tenantId,
      w.brand, w.name, w.finish, w.diameter, w.width,
      w.offset, w.boltPattern, w.priceEach,
      w.imageFrontUrl, w.imageAngleUrl ?? null,
    ],
  });
}

await client.execute({
  sql: `INSERT INTO builds (id, tenant_id, vehicle_year, vehicle_make, vehicle_model, vehicle_trim, tire_size, customer_email, customer_name, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  args: [randomUUID(), tenantId, 2022, "Toyota", "Camry", "SE", "235/40R19", "jane@example.com", "Jane Smith", "quote_requested"],
});
await client.execute({
  sql: `INSERT INTO builds (id, tenant_id, vehicle_year, vehicle_make, vehicle_model, vehicle_trim, tire_size, customer_email, customer_name, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  args: [randomUUID(), tenantId, 2021, "Honda", "Accord", "Sport", "245/40R18", "mike@example.com", "Mike Johnson", "saved"],
});
await client.execute({
  sql: `INSERT INTO builds (id, tenant_id, vehicle_year, vehicle_make, vehicle_model, vehicle_trim, tire_size, customer_email, customer_name, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  args: [randomUUID(), tenantId, 2023, "BMW", "3 Series", "M Sport", "255/35R19", null, null, "draft"],
});

console.log("✅ Seeded demo shop");
console.log("   Login: owner@demoshop.com / password123");
console.log("   Embed slug: demo-shop");
client.close();
