import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { wheels } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import Link from "next/link";
import WheelToggle from "@/components/dashboard/WheelToggle";

export default async function WheelsPage() {
  const session = await getServerSession(authOptions);
  const tenantId = (session?.user as any)?.tenantId;

  const items = await db.query.wheels.findMany({
    where: eq(wheels.tenantId, tenantId),
    orderBy: (w, { asc }) => [asc(w.brand), asc(w.name)],
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Wheel Inventory</h1>
          <p className="text-gray-500 text-sm mt-1">
            {items.filter((w) => w.isActive).length} active ·{" "}
            {items.length} total
          </p>
        </div>
        <Link href="/dashboard/wheels/new" className="btn-primary">
          + Add wheel
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-400 mb-4">No wheels in inventory yet.</p>
          <Link href="/dashboard/wheels/new" className="btn-primary">
            Add your first wheel
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Wheel</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Specs</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((wheel) => (
                <tr key={wheel.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={wheel.imageFrontUrl}
                        alt={`${wheel.brand} ${wheel.name}`}
                        className="w-12 h-12 object-contain rounded bg-gray-100"
                      />
                      <div>
                        <p className="font-medium">{wheel.brand}</p>
                        <p className="text-gray-500">{wheel.name}</p>
                        {wheel.finish && (
                          <p className="text-xs text-gray-400">{wheel.finish}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <p>{wheel.diameter}" × {wheel.width}"</p>
                    <p className="text-xs text-gray-400">{wheel.boltPattern}{wheel.offset != null ? ` · ET${wheel.offset}` : ""}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {wheel.priceEach
                      ? `$${(wheel.priceEach / 100).toFixed(0)}`
                      : <span className="text-gray-300">—</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <WheelToggle wheelId={wheel.id} isActive={wheel.isActive} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
