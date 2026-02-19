import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { builds, wheels } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import Link from "next/link";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-gray-100 text-gray-500",
  saved: "bg-blue-50 text-blue-700",
  quote_requested: "bg-brand-100 text-brand-700",
  quoted: "bg-purple-50 text-purple-700",
  won: "bg-green-50 text-green-700",
};

export default async function BuildsPage() {
  const session = await getServerSession(authOptions);
  const tenantId = (session?.user as any)?.tenantId;

  // Fetch builds with wheel info
  const allBuilds = await db.query.builds.findMany({
    where: eq(builds.tenantId, tenantId),
    orderBy: (b, { desc }) => [desc(b.createdAt)],
  });

  // Fetch all wheels for name lookup
  const allWheels = await db.query.wheels.findMany({
    where: eq(wheels.tenantId, tenantId),
  });
  const wheelMap = Object.fromEntries(allWheels.map((w) => [w.id, w]));

  const quoteCount = allBuilds.filter((b) => b.status === "quote_requested").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Builds & Leads</h1>
          <p className="text-gray-500 text-sm mt-1">
            {quoteCount} pending quote{quoteCount !== 1 ? "s" : ""} ·{" "}
            {allBuilds.length} total builds
          </p>
        </div>
      </div>

      {allBuilds.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-400 mb-2">No builds yet.</p>
          <p className="text-sm text-gray-400">
            Share your embed widget to start capturing customer builds.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Wheel</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allBuilds.map((build) => {
                const wheel = build.wheelId ? wheelMap[build.wheelId] : null;
                return (
                  <tr key={build.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {build.vehicleYear} {build.vehicleMake} {build.vehicleModel}
                      </p>
                      {build.vehicleTrim && (
                        <p className="text-xs text-gray-400">{build.vehicleTrim}</p>
                      )}
                      {build.tireSize && (
                        <p className="text-xs text-gray-400">Tires: {build.tireSize}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {wheel ? (
                        <div className="flex items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={wheel.imageFrontUrl}
                            alt=""
                            className="w-8 h-8 object-contain rounded bg-gray-100"
                          />
                          <div>
                            <p className="text-xs font-medium">{wheel.brand} {wheel.name}</p>
                            <p className="text-xs text-gray-400">{wheel.diameter}" × {wheel.width}"</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {build.customerName ? (
                        <div>
                          <p className="font-medium">{build.customerName}</p>
                          {build.customerEmail && (
                            <a
                              href={`mailto:${build.customerEmail}`}
                              className="text-xs text-brand-600 hover:underline"
                            >
                              {build.customerEmail}
                            </a>
                          )}
                          {build.customerPhone && (
                            <p className="text-xs text-gray-400">{build.customerPhone}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-300 text-xs">Anonymous</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                      {new Date(build.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          STATUS_STYLES[build.status] ?? STATUS_STYLES.draft
                        }`}
                      >
                        {build.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
