import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import SessionProvider from "@/components/SessionProvider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar */}
        <aside className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0">
          <div className="h-16 flex items-center px-6 border-b border-gray-100">
            <Link href="/dashboard" className="text-lg font-bold tracking-tight">
              Build<span className="text-brand-600">View</span>
            </Link>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-0.5">
            {[
              { href: "/dashboard", label: "Overview", icon: "⊞" },
              { href: "/dashboard/wheels", label: "Wheels", icon: "○" },
              { href: "/dashboard/builds", label: "Builds & Leads", icon: "◈" },
              { href: "/dashboard/settings", label: "Settings & Embed", icon: "⚙" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="px-4 py-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 truncate">
              {(session.user as any).tenantName}
            </p>
            <p className="text-xs text-gray-400 truncate">{session.user?.email}</p>
            <Link
              href="/api/auth/signout"
              className="text-xs text-brand-600 hover:underline mt-2 inline-block"
            >
              Sign out
            </Link>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-5xl mx-auto px-6 py-8">{children}</div>
        </main>
      </div>
    </SessionProvider>
  );
}
