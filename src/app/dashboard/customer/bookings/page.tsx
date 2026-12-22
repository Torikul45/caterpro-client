
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadBookings = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again to view your bookings.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch bookings.");
        }

        if (!ignore) {
          setBookings(result.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading bookings.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again to cancel your booking.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to cancel booking.");
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "Cancelled" }
            : booking,
        ),
      );

      toast.success(result.message || "Booking cancelled successfully!");
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong while cancelling booking.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setCancellingId(null);
    }
  };

  const totalAmount = bookings.reduce(
    (total, booking) => total + booking.totalAmount,
    0,
  );

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Cancelled":
      case "Rejected":
        return "bg-red-50 text-red-700 ring-red-200";
      case "Completed":
      case "Paid":
        return "bg-green-50 text-green-700 ring-green-200";
      default:
        return "bg-orange-50 text-orange-700 ring-orange-200";
    }
  };

  return (
    <section className="min-h-screen bg-[#fffaf5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
            Customer Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            My Booking History
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Keep track of your catering events, booking progress and payment
            information in one place.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Bookings
                </p>
                <p className="mt-3 text-3xl font-extrabold text-gray-900">
                  {loading ? "..." : bookings.length}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  All your catering bookings
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-2xl">
                📋
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Booking Amount
                </p>
                <p className="mt-3 text-3xl font-extrabold text-orange-600">
                  {loading ? "..." : `৳${totalAmount.toLocaleString()}`}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Combined booking amount
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-2xl">
                ৳
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 sm:px-7 sm:py-6">
            <h2 className="text-xl font-bold text-gray-900">
              Booking History
            </h2>
            <p className="text-sm text-gray-500">
              Track your booking and payment information.
            </p>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
              <p className="mt-4 text-sm text-gray-500">
                Loading your bookings...
              </p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="text-5xl">🍽️</div>
              <h3 className="mt-5 text-lg font-bold text-gray-900">
                No Bookings Yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your catering bookings will appear here.
              </p>
              <Link
                href="/packages"
                className="mt-6 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-262.5 text-left text-sm">
                <thead className="bg-orange-50/70 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Package</th>
                    <th className="px-5 py-4 font-semibold">Event Date</th>
                    <th className="px-5 py-4 font-semibold">Guests</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Booking Status</th>
                    <th className="px-5 py-4 font-semibold">Payment Status</th>
                    <th className="px-5 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition hover:bg-orange-50/40"
                    >
                      <td className="px-6 py-5">
                        <p className="font-bold text-gray-900">
                          {booking.packageName}
                        </p>
                        <Link
                          href={`/dashboard/customer/bookings/${booking._id}`}
                          className="mt-1 inline-flex text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                        >
                          View Details →
                        </Link>
                      </td>

                      <td className="px-5 py-5 whitespace-nowrap text-gray-600">
                        {new Date(booking.eventDate).toLocaleDateString(
                          "en-GB",
                        )}
                      </td>

                      <td className="px-5 py-5 text-gray-600">
                        {booking.guestCount}
                      </td>

                      <td className="px-5 py-5 font-bold whitespace-nowrap text-gray-900">
                        ৳{booking.totalAmount.toLocaleString()}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(booking.status)}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(booking.paymentStatus)}`}
                        >
                          {booking.paymentStatus}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        {booking.status === "Requested" ? (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={cancellingId === booking._id}
                            className="whitespace-nowrap rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === booking._id
                              ? "Cancelling..."
                              : "Cancel Booking"}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">
                            No action
                          </span>
                        )}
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
