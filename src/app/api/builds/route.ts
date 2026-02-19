import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { builds, tenants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";

// GET /api/builds                   — dashboard (auth)
// GET /api/builds?slug=demo-shop    — widget: look up by tenant slug
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.slug, slug),
    });
    if (!tenant) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }
    // Only expose non-sensitive fields to public widget
    return NextResponse.json({ tenantId: tenant.id });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await db.query.builds.findMany({
    where: eq(builds.tenantId, session.user.tenantId),
    orderBy: (b, { desc }) => [desc(b.createdAt)],
    with: { wheel: true } as any,
  });

  return NextResponse.json({ builds: items });
}

const BuildSchema = z.object({
  tenantId: z.string().uuid(),
  vehicleYear: z.number().int().min(1980).max(new Date().getFullYear() + 1),
  vehicleMake: z.string().min(1).max(100),
  vehicleModel: z.string().min(1).max(100),
  vehicleTrim: z.string().max(100).optional(),
  wheelId: z.string().uuid().optional(),
  tireSize: z.string().max(30).optional(),
  originalPhotoDataUrl: z.string().optional(),
  compositePhotoDataUrl: z.string().optional(),
  wheelAnnotations: z.string().optional(), // JSON string
  status: z.enum(["draft", "saved", "quote_requested"]).optional(),
});

// POST /api/builds  — create build (public, from widget)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = BuildSchema.parse(body);

    // Verify tenant exists
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, data.tenantId),
    });
    if (!tenant) {
      return NextResponse.json({ error: "Invalid tenant" }, { status: 400 });
    }

    const build = await db
      .insert(builds)
      .values({
        id: randomUUID(),
        tenantId: data.tenantId,
        vehicleYear: data.vehicleYear,
        vehicleMake: data.vehicleMake,
        vehicleModel: data.vehicleModel,
        vehicleTrim: data.vehicleTrim ?? null,
        wheelId: data.wheelId ?? null,
        tireSize: data.tireSize ?? null,
        originalPhotoDataUrl: data.originalPhotoDataUrl ?? null,
        compositePhotoDataUrl: data.compositePhotoDataUrl ?? null,
        wheelAnnotations: data.wheelAnnotations ?? null,
        status: data.status ?? "draft",
      })
      .returning();

    return NextResponse.json({ build: build[0] }, { status: 201 });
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
