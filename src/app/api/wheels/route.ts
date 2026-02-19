import { db } from "@/lib/db";
import { tenants, wheels } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { authOptions } from "@/lib/auth";

// GET /api/wheels?slug=demo-shop        — widget (public, by tenant slug)
// GET /api/wheels                       — dashboard (auth required)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (slug) {
    // Public widget path — look up tenant by slug
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.slug, slug),
    });
    if (!tenant) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }
    const items = await db.query.wheels.findMany({
      where: and(eq(wheels.tenantId, tenant.id), eq(wheels.isActive, true)),
      orderBy: (w, { asc }) => [asc(w.brand), asc(w.name)],
    });
    return NextResponse.json({ wheels: items, tenant });
  }

  // Dashboard path — require auth
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await db.query.wheels.findMany({
    where: eq(wheels.tenantId, session.user.tenantId),
    orderBy: (w, { asc }) => [asc(w.brand), asc(w.name)],
  });
  return NextResponse.json({ wheels: items });
}

const WheelSchema = z.object({
  brand: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  finish: z.string().max(100).optional(),
  sku: z.string().max(100).optional(),
  diameter: z.number().min(10).max(36),
  width: z.number().min(4).max(16),
  offset: z.number().int().min(-100).max(150).optional(),
  boltPattern: z.string().min(1).max(30),
  priceEach: z.number().int().min(0).optional(),
  imageFrontUrl: z.string().url(),
  imageAngleUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

// POST /api/wheels  — create wheel (auth required)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = WheelSchema.parse(body);

    const wheel = await db
      .insert(wheels)
      .values({
        id: randomUUID(),
        tenantId: session.user.tenantId,
        brand: data.brand,
        name: data.name,
        finish: data.finish ?? null,
        sku: data.sku ?? null,
        diameter: data.diameter,
        width: data.width,
        offset: data.offset ?? null,
        boltPattern: data.boltPattern,
        priceEach: data.priceEach ?? null,
        imageFrontUrl: data.imageFrontUrl,
        imageAngleUrl: data.imageAngleUrl ?? null,
        isActive: data.isActive ?? true,
      })
      .returning();

    return NextResponse.json({ wheel: wheel[0] }, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { error: err.errors[0]?.message ?? "Validation error" },
        { status: 422 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
