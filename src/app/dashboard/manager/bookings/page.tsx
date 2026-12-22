
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface Booking {
  _id: string;
  packageName: string;
  customerName: string;
  eventDate: string;
  eventType: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: string;
}

const getStatusClass = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "confirmed") {
    return "bg-green-100 text-green-700";
  }

  if (normalizedStatus === "requested") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (normalizedStatus === "rejected") {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-700";
};

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please login again."
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/manager/requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load bookings");
        }

        setBookings(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const updateBookingStatus = async (
    bookingId: string,
    decision: "Confirmed" | "Rejected"
  ) => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/decision`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ decision }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update booking");
      }

      setBookings((previous) =>
        previous.filter((booking) => booking._id !== bookingId)
      );

      toast.success(
        result.message ||
          (decision === "Confirmed"
            ? "Booking accepted successfully!"
            : "Booking rejected successfully!")
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  };

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Booking Requests
        </h1>

        <p className="mb-8 text-gray-600">
          View and manage customer booking requests.
        </p>

        {loading ? (
          <div
            role="status"
            aria-label="Loading bookings"
            className="flex flex-col items-center justify-center gap-4 rounded-xl bg-white p-10 shadow-sm"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
            <p className="text-gray-600">Loading bookings...</p>
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl bg-white p-6 text-red-600 shadow-sm"
          >
            {error}
          </p>
        ) : bookings.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-gray-600 shadow-sm">
            No booking requests found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm transition duration-200 hover:shadow-md">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-orange-100 text-gray-700">
                <tr>
                  <th className="p-4 font-semibold">Package</th>
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Event Type</th>
                  <th className="p-4 font-semibold">Event Date</th>
                  <th className="p-4 font-semibold">Location</th>
                  <th className="p-4 font-semibold">Guests</th>
                  <th className="p-4 font-semibold">Total Amount</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="border-t border-gray-100 transition duration-200 hover:bg-orange-50/70"
                  >
                    <td className="p-4 font-medium text-gray-900">
                      {booking.packageName}
                    </td>

                    <td className="p-4 text-gray-700">
                      {booking.customerName}
                    </td>

                    <td className="p-4 text-gray-700">
                      {booking.eventType}
                    </td>

                    <td className="p-4 text-gray-600">
                      {new Date(booking.eventDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-gray-700">
                      {booking.location}
                    </td>

                    <td className="p-4 text-gray-700">
                      {booking.guestCount}
                    </td>

                    <td className="p-4 font-semibold text-gray-900">
                      ৳{booking.totalAmount.toLocaleString("en-BD")}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {booking.status === "Requested" && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateBookingStatus(booking._id, "Confirmed")
                            }
                            className="rounded-lg bg-green-600 px-3 py-2 font-medium text-white transition duration-200 hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                          >
                            Accept
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateBookingStatus(booking._id, "Rejected")
                            }
                            className="rounded-lg bg-red-600 px-3 py-2 font-medium text-white transition duration-200 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
