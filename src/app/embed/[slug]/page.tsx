import { db } from "@/lib/db";
import { tenants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import WidgetRoot from "@/components/widget/WidgetRoot";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, params.slug),
  });
  return {
    title: tenant ? `${tenant.name} — Wheel Visualizer` : "Wheel Visualizer",
  };
}

export default async function EmbedPage({ params }: Props) {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, params.slug),
  });

  if (!tenant) notFound();

  return <WidgetRoot tenant={tenant} />;
}
