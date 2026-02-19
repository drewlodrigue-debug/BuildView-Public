import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { tenants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const PatchSchema = z.object({
  notifyEmail: z.string().email().optional().nullable(),
  ctaText: z.string().max(60).optional(),
  themeColor: z.string().max(20).optional(),
  logoUrl: z.string().url().optional().nullable(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).tenantId !== params.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = PatchSchema.parse(body);

    await db.update(tenants).set(data).where(eq(tenants.id, params.id));

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { error: err.errors[0]?.message ?? "Validation error" },
        { status: 422 }
      );
    }
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
