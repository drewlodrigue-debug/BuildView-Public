import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { tenants, users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";

const RegisterSchema = z.object({
  shopName: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens"),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = RegisterSchema.parse(body);

    // Check slug uniqueness
    const existing = await db.query.tenants.findFirst({
      where: eq(tenants.slug, data.slug),
    });
    if (existing) {
      return NextResponse.json(
        { error: "That shop URL is already taken. Choose a different slug." },
        { status: 400 }
      );
    }

    // Check email uniqueness
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, data.email.toLowerCase()),
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 400 }
      );
    }

    const tenantId = randomUUID();
    const userId = randomUUID();

    await db.insert(tenants).values({
      id: tenantId,
      slug: data.slug,
      name: data.shopName,
      ownerEmail: data.email.toLowerCase(),
      notifyEmail: data.email.toLowerCase(),
    });

    await db.insert(users).values({
      id: userId,
      tenantId,
      email: data.email.toLowerCase(),
      name: data.name,
      passwordHash: await hashPassword(data.password),
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { error: err.errors[0]?.message ?? "Validation error" },
        { status: 422 }
      );
    }
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
