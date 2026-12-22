
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface Booking {
  _id: string;
  packageName: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

interface CustomerStats {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalAmountPaid: number;
  recentBookings: Booking[];
}

export default function CustomerDashboard() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again to view your dashboard.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/customer/stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch dashboard statistics.",
          );
        }

        if (!ignore) {
          setStats(result.data);
          setBookings(result.data.recentBookings || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading dashboard.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  const statCards = [
    {
      title: "Total Bookings",
      value: stats?.totalBookings ?? 0,
    },
    {
      title: "Pending Bookings",
      value: stats?.pendingRequests ?? 0,
    },
    {
      title: "Confirmed Bookings",
      value: stats?.confirmedBookings ?? 0,
    },
    {
      title: "Completed Bookings",
      value: stats?.completedEvents ?? 0,
    },
    {
      title: "Total Amount Paid",
      value: `৳${(stats?.totalAmountPaid ?? 0).toLocaleString("en-BD")}`,
    },
  ];

  const navigationCards = [
    {
      href: "/dashboard/customer/bookings",
      title: "My Bookings",
      description: "View your catering booking history.",
    },
    {
      href: "/dashboard/customer/payments",
      title: "Payment History",
      description: "View your payment records.",
    },
    {
      href: "/dashboard/customer/profile",
      title: "My Profile",
      description: "View and update your profile.",
    },
  ];

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 sm:mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Customer Dashboard
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            My Dashboard
          </h1>
          <p className="mt-3 text-gray-600">
            Manage your catering bookings and payment history.
          </p>
        </div>

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="flex min-h-32 flex-col justify-between rounded-2xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-sm font-medium text-gray-500">
                {card.title}
              </p>
              {loading ? (
                <div
                  role="status"
                  aria-label={`Loading ${card.title}`}
                  className="mt-4 h-7 w-7 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500"
                />
              ) : (
                <h2 className="mt-3 text-3xl font-bold text-gray-900">
                  {card.value}
                </h2>
              )}
            </div>
          ))}
        </div>

        {navigationCards.length > 0 && (
          <div className="mb-10 grid gap-5 md:grid-cols-3">
            {navigationCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                <h2 className="text-xl font-bold text-gray-900 transition duration-200 group-hover:text-orange-600">
                  {card.title}
                </h2>
                <p className="mt-3 flex-1 text-gray-600">
                  {card.description}
                </p>
              </Link>
            ))}
          </div>
        )}

        <div className="mb-10 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-gray-900">
              My Bookings
            </h2>
            <Link
              href="/dashboard/customer/bookings"
              className="rounded-md font-semibold text-orange-600 transition duration-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <div
              role="status"
              aria-label="Loading bookings"
              className="flex flex-col items-center justify-center gap-3 py-10"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
              <p className="text-sm text-gray-600">Loading bookings...</p>
            </div>
          ) : error ? (
            <p
              role="alert"
              className="py-8 text-center text-sm text-red-600"
            >
              {error}
            </p>
          ) : bookings.length === 0 ? (
            <p className="py-8 text-center text-gray-600">
              You have no bookings yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="border-b bg-orange-50 text-gray-700">
                  <tr>
                    <th className="p-4">Package</th>
                    <th className="p-4">Event Date</th>
                    <th className="p-4">Guests</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Booking Status</th>
                    <th className="p-4">Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="border-b border-gray-100 transition duration-150 hover:bg-orange-50/60"
                    >
                      <td className="p-4 font-medium text-gray-900">
                        {booking.packageName}
                      </td>
                      <td className="p-4 text-gray-600">
                        {booking.eventDate}
                      </td>
                      <td className="p-4 text-gray-600">
                        {booking.guestCount}
                      </td>
                      <td className="p-4 font-medium text-gray-900">
                        ৳{booking.totalAmount.toLocaleString("en-BD")}
                      </td>
                      <td className="p-4 text-gray-600">
                        {booking.status}
                      </td>
                      <td className="p-4 text-gray-600">
                        {booking.paymentStatus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
