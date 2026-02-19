import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { tenants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import EmbedSettings from "@/components/dashboard/EmbedSettings";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  const tenantId = (session?.user as any)?.tenantId;

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
  });

  if (!tenant) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">Settings & Embed</h1>
      <EmbedSettings tenant={tenant} />
    </div>
  );
}
