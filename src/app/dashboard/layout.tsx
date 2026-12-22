
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { toast } from "sonner";

type DashboardRole = "admin" | "manager" | "customer";

const navigation: Record<DashboardRole, { label: string; href: string }[]> = {
  admin: [
    { label: "Dashboard", href: "/dashboard/admin" },
    { label: "Manage Users", href: "/dashboard/admin/users" },
    { label: "Manage Packages", href: "/dashboard/admin/packages" },
    { label: "Manage Bookings", href: "/dashboard/admin/bookings" },
    { label: "Manage Categories", href: "/dashboard/admin/categories" },
    { label: "Transactions", href: "/dashboard/admin/transactions" },
    { label: "Profile", href: "/dashboard/admin/profile" },
  ],
  manager: [
    { label: "Dashboard", href: "/dashboard/manager" },
    { label: "My Packages", href: "/dashboard/manager/packages" },
    { label: "Bookings", href: "/dashboard/manager/bookings" },
    { label: "Events", href: "/dashboard/manager/events" },
    { label: "Payments", href: "/dashboard/manager/payments" },
    { label: "Profile", href: "/dashboard/manager/profile" },
  ],
  customer: [
    { label: "Dashboard", href: "/dashboard/customer" },
    { label: "Explore Packages", href: "/dashboard/customer/packages" },
    { label: "My Bookings", href: "/dashboard/customer/bookings" },
    { label: "Payments", href: "/dashboard/customer/payments" },
    { label: "Profile", href: "/dashboard/customer/profile" },
  ],
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  const role = user?.role as DashboardRole | undefined;

  const dashboardHome =
    role === "admin"
      ? "/dashboard/admin"
      : role === "manager"
        ? "/dashboard/manager"
        : "/dashboard/customer";

  const links = role ? navigation[role] || [] : [];

  const pathRole = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/manager")
      ? "manager"
      : pathname.startsWith("/dashboard/customer")
        ? "customer"
        : null;

  useEffect(() => {
    if (isPending) return;

    if (!user || !role || !navigation[role]) {
      router.replace("/login");
      return;
    }

    if (pathRole && pathRole !== role) {
      router.replace(dashboardHome);
    }
  }, [isPending, user, role, pathRole, dashboardHome, router]);

  const handleLogout = async () => {
    try {
      const result = await signOut();

      if (result.error) {
        toast.error("Logout failed. Please try again.");
        return;
      }

      toast.success("Logout successful!");

      setMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (
    !user ||
    !role ||
    !navigation[role] ||
    (pathRole !== null && pathRole !== role)
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-gray-600">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-white shadow-sm md:flex md:flex-col">
        <Link
          href={dashboardHome}
          className="border-b border-gray-100 px-6 py-6 text-2xl font-bold text-orange-600"
        >
          CaterPro
        </Link>

        <div className="border-b border-gray-100 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {role} Panel
          </p>
          <p className="mt-2 truncate font-semibold text-gray-900">
            {user.name || "User"}
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {links.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-4 py-3 font-medium transition ${
                  active
                    ? "bg-orange-100 text-orange-700"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <Link
            href="/"
            className="mb-3 block rounded-lg px-4 py-2 text-gray-600 hover:bg-orange-50"
          >
            Visit Website
          </Link>

          <button
            onClick={handleLogout}
            className="w-full rounded-lg px-4 py-2 text-left text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Dashboard Area */}
      <div className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-2xl text-gray-700 md:hidden"
              aria-label="Toggle dashboard navigation"
            >
              {menuOpen ? "✕" : "☰"}
            </button>

            <Link
              href={dashboardHome}
              className="text-xl font-bold text-orange-600 md:hidden"
            >
              CaterPro
            </Link>

            <h1 className="hidden font-semibold text-gray-800 md:block">
              {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 bg-cover bg-center font-semibold text-orange-700"
              style={
                user.image
                  ? { backgroundImage: `url(${user.image})` }
                  : undefined
              }
            >
              {!user.image && user.name?.charAt(0).toUpperCase()}
            </div>

            <div className="hidden sm:block">
              <p className="font-semibold text-gray-800">
                {user.name || "User"}
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        </header>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="space-y-2 border-b border-gray-200 bg-white p-4 md:hidden">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-4 py-3 font-medium ${
                  pathname === item.href
                    ? "bg-orange-100 text-orange-700"
                    : "text-gray-600 hover:bg-orange-50"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-orange-50"
            >
              Visit Website
            </Link>

            <button
              onClick={handleLogout}
              className="w-full rounded-lg px-4 py-3 text-left text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </nav>
        )}

        {/* Main Content */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
