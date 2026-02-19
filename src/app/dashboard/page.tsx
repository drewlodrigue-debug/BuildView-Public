import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { builds, wheels } from "@/lib/schema";
import { and, count, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import Link from "next/link";

export default async function DashboardOverview() {
  const session = await getServerSession(authOptions);
  const tenantId = (session?.user as any)?.tenantId;
  const tenantSlug = (session?.user as any)?.tenantSlug;

  const [wheelCount] = await db
    .select({ value: count() })
    .from(wheels)
    .where(and(eq(wheels.tenantId, tenantId), eq(wheels.isActive, true)));

  const [buildCount] = await db
    .select({ value: count() })
    .from(builds)
    .where(eq(builds.tenantId, tenantId));

  const [quoteCount] = await db
    .select({ value: count() })
    .from(builds)
    .where(
      and(
        eq(builds.tenantId, tenantId),
        eq(builds.status, "quote_requested")
      )
    );

  const recentBuilds = await db.query.builds.findMany({
    where: eq(builds.tenantId, tenantId),
    orderBy: (b, { desc }) => [desc(b.createdAt)],
    limit: 5,
  });

  const stats = [
    { label: "Active wheels", value: wheelCount.value, href: "/dashboard/wheels" },
    { label: "Total builds", value: buildCount.value, href: "/dashboard/builds" },
    { label: "Quote requests", value: quoteCount.value, href: "/dashboard/builds" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back, {session?.user?.name}
          </p>
        </div>
        <Link
          href={`/embed/${tenantSlug}`}
          target="_blank"
          className="btn-secondary text-sm"
        >
          Preview widget ↗
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-6 hover:shadow-md transition-shadow">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-4xl font-bold mt-1">{s.value}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="card p-6">
          <h2 className="font-semibold mb-1">Add wheels to inventory</h2>
          <p className="text-sm text-gray-500 mb-4">
            Upload wheel images and specs so customers can preview them.
          </p>
          <Link href="/dashboard/wheels/new" className="btn-primary text-sm">
            Add wheel
          </Link>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold mb-1">Get your embed code</h2>
          <p className="text-sm text-gray-500 mb-4">
            One snippet to add the visualizer to any website.
          </p>
          <Link href="/dashboard/settings" className="btn-secondary text-sm">
            View embed code
          </Link>
        </div>
      </div>

      {/* Recent builds */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold">Recent builds</h2>
          <Link href="/dashboard/builds" className="text-sm text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        {recentBuilds.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">
            No builds yet. Share your widget link to get started.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentBuilds.map((build) => (
              <li key={build.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {build.vehicleYear} {build.vehicleMake} {build.vehicleModel}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {build.customerName ?? "Anonymous"} ·{" "}
                    {new Date(build.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    build.status === "quote_requested"
                      ? "bg-brand-100 text-brand-700"
                      : build.status === "saved"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {build.status.replace("_", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
