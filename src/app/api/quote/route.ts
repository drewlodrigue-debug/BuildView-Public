import { db } from "@/lib/db";
import { builds, tenants, wheels } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

const QuoteSchema = z.object({
  buildId: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  notes: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = QuoteSchema.parse(body);

    // Verify build belongs to tenant
    const build = await db.query.builds.findFirst({
      where: and(
        eq(builds.id, data.buildId),
        eq(builds.tenantId, data.tenantId)
      ),
    });
    if (!build) {
      return NextResponse.json({ error: "Build not found" }, { status: 404 });
    }

    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, data.tenantId),
    });

    const wheel = build.wheelId
      ? await db.query.wheels.findFirst({
          where: eq(wheels.id, build.wheelId),
        })
      : null;

    // Update build with customer info
    await db
      .update(builds)
      .set({
        customerName: data.name,
        customerEmail: data.email,
        customerPhone: data.phone ?? null,
        notes: data.notes ?? null,
        status: "quote_requested",
        updatedAt: new Date().toISOString(),
      })
      .where(eq(builds.id, data.buildId));

    // Send notification email if Resend is configured
    const RESEND_KEY = process.env.RESEND_API_KEY;
    const notifyEmail = tenant?.notifyEmail;

    if (RESEND_KEY && notifyEmail && !RESEND_KEY.startsWith("re_your")) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(RESEND_KEY);

        await resend.emails.send({
          from: process.env.QUOTE_EMAIL_FROM ?? "quotes@buildview.io",
          to: notifyEmail,
          subject: `New quote request from ${data.name} — BuildView`,
          html: buildQuoteEmailHtml({
            shopName: tenant?.name ?? "Your Shop",
            customer: data,
            build,
            wheel,
          }),
        });
      } catch (emailErr) {
        // Don't fail the request if email fails — log and continue
        console.error("Failed to send quote email:", emailErr);
      }
    }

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

function buildQuoteEmailHtml({
  shopName,
  customer,
  build,
  wheel,
}: {
  shopName: string;
  customer: z.infer<typeof QuoteSchema>;
  build: any;
  wheel: any;
}) {
  return `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
      <h2 style="color:#1a1a1a">New Quote Request — ${shopName}</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
        <tr><td style="padding:8px 0;color:#666;width:140px">Customer</td>
            <td style="padding:8px 0;font-weight:500">${customer.name}</td></tr>
        <tr><td style="padding:8px 0;color:#666">Email</td>
            <td style="padding:8px 0"><a href="mailto:${customer.email}">${customer.email}</a></td></tr>
        ${customer.phone ? `<tr><td style="padding:8px 0;color:#666">Phone</td><td style="padding:8px 0">${customer.phone}</td></tr>` : ""}
        <tr><td style="padding:8px 0;color:#666">Vehicle</td>
            <td style="padding:8px 0">${build.vehicleYear} ${build.vehicleMake} ${build.vehicleModel}${build.vehicleTrim ? ` ${build.vehicleTrim}` : ""}</td></tr>
        ${wheel ? `<tr><td style="padding:8px 0;color:#666">Wheel</td>
            <td style="padding:8px 0">${wheel.brand} ${wheel.name}${wheel.finish ? ` — ${wheel.finish}` : ""} (${wheel.diameter}"×${wheel.width}")</td></tr>` : ""}
        ${build.tireSize ? `<tr><td style="padding:8px 0;color:#666">Tire size</td><td style="padding:8px 0">${build.tireSize}</td></tr>` : ""}
        ${customer.notes ? `<tr><td style="padding:8px 0;color:#666;vertical-align:top">Notes</td><td style="padding:8px 0">${customer.notes}</td></tr>` : ""}
      </table>
      <p style="color:#888;font-size:13px">Sent via BuildView</p>
    </div>
  `;
}
