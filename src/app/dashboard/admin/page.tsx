"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";

interface StatusItem {
  _id: string;
  count: number;
}

interface ManagerItem {
  managerId: string;
  managerName: string;
  managerEmail: string;
  totalBookings: number;
}

interface PopularPackage {
  packageId: string;
  packageName: string;
  totalBookings: number;
}

interface MonthlyRevenue {
  year: number;
  month: number;
  revenue: number;
}

interface AdminStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  completedEvents: number;
  totalRevenue: number;
  statusDistribution: StatusItem[];
  managerBookingCounts: ManagerItem[];
  popularPackages: PopularPackage[];
  monthlyRevenue: MonthlyRevenue[];
}

const emptyStats: AdminStats = {
  totalCustomers: 0,
  totalManagers: 0,
  totalPackages: 0,
  totalBookings: 0,
  completedEvents: 0,
  totalRevenue: 0,
  statusDistribution: [],
  managerBookingCounts: [],
  popularPackages: [],
  monthlyRevenue: [],
};

const formatCurrency = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

const formatMonth = (month: number) =>
  new Date(2000, month - 1).toLocaleString("en-US", {
    month: "short",
  });

const statusColors: Record<string, string> = {
  Requested: "bg-yellow-500",
  Confirmed: "bg-blue-500",
  Preparation: "bg-purple-500",
  "In Progress": "bg-orange-500",
  Completed: "bg-green-500",
  Cancelled: "bg-red-500",
  Rejected: "bg-gray-500",
};

export default function AdminDashboard() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/admin/stats`,
          {
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load dashboard statistics"
          );
        }

        setStats({
          ...emptyStats,
          ...result.data,
          statusDistribution: result.data.statusDistribution || [],
          managerBookingCounts: result.data.managerBookingCounts || [],
          popularPackages: result.data.popularPackages || [],
          monthlyRevenue: result.data.monthlyRevenue || [],
        });
      } catch (err) {
        setStatsError(
          err instanceof Error ? err.message : "Failed to load statistics"
        );
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Registered Customers",
      value: stats.totalCustomers,
    },
    {
      title: "Total Catering Managers",
      value: stats.totalManagers,
    },
    {
      title: "Total Catering Packages",
      value: stats.totalPackages,
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
    },
    {
      title: "Total Completed Events",
      value: stats.completedEvents,
    },
    {
      title: "Total Revenue Received",
      value: formatCurrency(stats.totalRevenue),
    },
  ];

  const maxMonthlyRevenue = Math.max(
    ...stats.monthlyRevenue.map((item) => item.revenue),
    1
  );

  const maxManagerBookings = Math.max(
    ...stats.managerBookingCounts.map((item) => item.totalBookings),
    1
  );

  const maxPopularBookings = Math.max(
    ...stats.popularPackages.map((item) => item.totalBookings),
    1
  );

  const totalStatusBookings = stats.statusDistribution.reduce(
    (total, item) => total + item.count,
    0
  );

  const statusGradient = (() => {
    if (!totalStatusBookings) return "conic-gradient(#e5e7eb 0% 100%)";

    const colors: Record<string, string> = {
      Requested: "#eab308",
      Confirmed: "#3b82f6",
      Preparation: "#a855f7",
      "In Progress": "#f97316",
      Completed: "#22c55e",
      Cancelled: "#ef4444",
      Rejected: "#6b7280",
    };

    let currentPercentage = 0;

    const segments = stats.statusDistribution.map((item) => {
      const start = currentPercentage;
      currentPercentage += (item.count / totalStatusBookings) * 100;

      return `${colors[item._id] || "#9ca3af"} ${start}% ${currentPercentage}%`;
    });

    return `conic-gradient(${segments.join(", ")})`;
  })();

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Dashboard Heading */}
        <div className="mb-10">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>

          <p className="mt-3 text-gray-600">
            Manage users, packages, bookings, and transactions.
          </p>
        </div>

        {/* Admin Profile */}
        <div className="mb-10 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Profile
          </h2>

          {isPending ? (
            <p className="text-gray-600">Loading profile...</p>
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-orange-100 bg-cover bg-center text-2xl font-bold text-orange-600"
                style={
                  user?.image
                    ? { backgroundImage: `url(${user.image})` }
                    : undefined
                }
              >
                {!user?.image && user?.name?.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">
                  {user?.name || "Admin"}
                </h3>

                <p className="mt-1 text-gray-600">
                  {user?.email || ""}
                </p>
              </div>

              <Link
                href="/dashboard/admin/profile"
                className="rounded-lg bg-orange-600 px-5 py-3 text-center font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                View Profile
              </Link>
            </div>
          )}
        </div>

        {/* Statistics */}
        {statsError && (
          <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
            {statsError}
          </p>
        )}

        <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <p className="text-gray-500">{item.title}</p>

              <h2 className="mt-3 text-3xl font-bold text-gray-900">
                {statsLoading ? "..." : item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Charts Heading */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Analytics Overview
          </h2>

          <p className="mt-2 text-gray-600">
            Monitor platform bookings, revenue, and package performance.
          </p>
        </div>

        {statsLoading ? (
          <div className="mb-10 grid gap-6 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex min-h-80 items-center justify-center rounded-2xl bg-white p-6 shadow-sm"
              >
                <div
                  role="status"
                  aria-label="Loading analytics"
                  className="flex flex-col items-center gap-3"
                >
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
                  <p className="text-sm font-medium text-gray-500">
                    Loading analytics...
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mb-10 grid gap-6 lg:grid-cols-2">
            {/* Booking Status Chart */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Booking Status Distribution
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Overview of all booking statuses.
              </p>

              {stats.statusDistribution.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center text-gray-500">
                  No booking data available.
                </div>
              ) : (
                <div className="flex flex-col items-center gap-8 py-8 sm:flex-row sm:justify-around">
                  <div
                    className="relative flex h-48 w-48 shrink-0 items-center justify-center rounded-full"
                    style={{ background: statusGradient }}
                  >
                    <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-3xl font-bold text-gray-900">
                        {totalStatusBookings}
                      </span>

                      <span className="text-xs text-gray-500">
                        Bookings
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-4 sm:max-w-52">
                    {stats.statusDistribution.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-3 w-3 shrink-0 rounded-full ${
                              statusColors[item._id] || "bg-gray-400"
                            }`}
                          />

                          <span className="truncate text-sm text-gray-600">
                            {item._id}
                          </span>
                        </div>

                        <span className="font-semibold text-gray-900">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Monthly Revenue Chart */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Monthly Revenue
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Revenue generated from successful payments.
              </p>

              {stats.monthlyRevenue.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center text-gray-500">
                  No revenue data available.
                </div>
              ) : (
                <div className="flex h-64 items-end gap-3 overflow-x-auto px-2 pb-2 pt-8">
                  {stats.monthlyRevenue.map((item) => (
                    <div
                      key={`${item.year}-${item.month}`}
                      className="flex h-full min-w-12 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-center text-xs font-semibold text-gray-700">
                        {formatCurrency(item.revenue)}
                      </span>

                      <div className="flex h-40 w-full items-end justify-center">
                        <div
                          className="w-full max-w-12 rounded-t-lg bg-orange-500 transition-all hover:bg-orange-600"
                          style={{
                            height: `${Math.max(
                              (item.revenue / maxMonthlyRevenue) * 100,
                              3
                            )}%`,
                          }}
                          title={formatCurrency(item.revenue)}
                        />
                      </div>

                      <span className="text-xs text-gray-500">
                        {formatMonth(item.month)} {item.year}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Manager Booking Chart */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Manager-wise Bookings
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Total bookings handled by each manager.
              </p>

              {stats.managerBookingCounts.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center text-gray-500">
                  No manager booking data available.
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  {stats.managerBookingCounts.map((item) => (
                    <div key={item.managerId}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-800">
                            {item.managerName}
                          </p>

                          <p className="truncate text-xs text-gray-500">
                            {item.managerEmail}
                          </p>
                        </div>

                        <span className="shrink-0 font-bold text-gray-900">
                          {item.totalBookings}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-orange-100">
                        <div
                          className="h-full rounded-full bg-orange-500 transition-all"
                          style={{
                            width: `${
                              (item.totalBookings / maxManagerBookings) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Popular Packages Chart */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Popular Catering Packages
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Top five packages based on total bookings.
              </p>

              {stats.popularPackages.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center text-gray-500">
                  No package booking data available.
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  {stats.popularPackages.map((item, index) => (
                    <div key={`${item.packageId}-${index}`}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="min-w-0 truncate font-semibold text-gray-800">
                          {index + 1}. {item.packageName}
                        </p>

                        <span className="shrink-0 font-bold text-gray-900">
                          {item.totalBookings}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-orange-100">
                        <div
                          className="h-full rounded-full bg-orange-500 transition-all"
                          style={{
                            width: `${
                              (item.totalBookings / maxPopularBookings) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Management Links */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Management
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Manage Users",
              description: "View and manage customers and catering managers.",
              href: "/dashboard/admin/users",
            },
            {
              title: "Manage Packages",
              description: "Review and manage catering packages.",
              href: "/dashboard/admin/packages",
            },
            {
              title: "Manage Bookings",
              description: "View and manage all customer bookings.",
              href: "/dashboard/admin/bookings",
            },
            {
              title: "Manage Categories",
              description: "Manage catering package categories.",
              href: "/dashboard/admin/categories",
            },
            {
              title: "Transactions",
              description: "View payments and platform revenue.",
              href: "/dashboard/admin/transactions",
            },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="rounded-2xl bg-white p-8 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              <h2 className="text-xl font-bold text-gray-900">
                {item.title}
              </h2>

              <p className="mt-3 text-gray-600">
                {item.description}
              </p>

              <span className="mt-5 inline-block font-semibold text-orange-600">
                Manage →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
