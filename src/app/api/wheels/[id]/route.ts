import { db } from "@/lib/db";
import { wheels } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

// PATCH /api/wheels/[id]  — toggle active / update price
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const allowed: Record<string, unknown> = {};
  if (body.isActive !== undefined) allowed.isActive = body.isActive;
  if (body.priceEach !== undefined) allowed.priceEach = body.priceEach;
  if (body.imageFrontUrl !== undefined) allowed.imageFrontUrl = body.imageFrontUrl;

  await db
    .update(wheels)
    .set(allowed)
    .where(
      and(
        eq(wheels.id, params.id),
        eq(wheels.tenantId, session.user.tenantId)
      )
    );

  return NextResponse.json({ success: true });
}

// DELETE /api/wheels/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db
    .delete(wheels)
    .where(
      and(
        eq(wheels.id, params.id),
        eq(wheels.tenantId, session.user.tenantId)
      )
    );

  return NextResponse.json({ success: true });
}
