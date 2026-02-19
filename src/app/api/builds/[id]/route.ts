import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { builds, tenants } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

// GET /api/builds/[id]  — can be accessed with ?tenantId= for widget continuity
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);
  const tenantId = searchParams.get("tenantId");

  if (tenantId) {
    const build = await db.query.builds.findFirst({
      where: and(eq(builds.id, params.id), eq(builds.tenantId, tenantId)),
    });
    if (!build) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ build });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const build = await db.query.builds.findFirst({
    where: and(
      eq(builds.id, params.id),
      eq(builds.tenantId, session.user.tenantId)
    ),
  });
  if (!build) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ build });
}

const PatchSchema = z.object({
  wheelId: z.string().uuid().optional().nullable(),
  tireSize: z.string().max(30).optional().nullable(),
  originalPhotoDataUrl: z.string().optional().nullable(),
  compositePhotoDataUrl: z.string().optional().nullable(),
  wheelAnnotations: z.string().optional().nullable(),
  customerEmail: z.string().email().optional().nullable(),
  customerName: z.string().max(100).optional().nullable(),
  customerPhone: z.string().max(30).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  status: z
    .enum(["draft", "saved", "quote_requested", "quoted", "won"])
    .optional(),
});

// PATCH /api/builds/[id]  — update build
// Accepts optional ?tenantId= for widget updates (no auth session)
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);
  const tenantIdFromQuery = searchParams.get("tenantId");

  let tenantId: string;

  if (tenantIdFromQuery) {
    // Widget update — verify build belongs to this tenant
    tenantId = tenantIdFromQuery;
  } else {
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    tenantId = session.user.tenantId;
  }

  try {
    const body = await req.json();
    const data = PatchSchema.parse(body);

    const updated = {
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await db
      .update(builds)
      .set(updated)
      .where(and(eq(builds.id, params.id), eq(builds.tenantId, tenantId)));

    return NextResponse.json({ success: true });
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

// DELETE /api/builds/[id]  — dashboard only
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db
    .delete(builds)
    .where(
      and(
        eq(builds.id, params.id),
        eq(builds.tenantId, session.user.tenantId)
      )
    );

  return NextResponse.json({ success: true });
}
