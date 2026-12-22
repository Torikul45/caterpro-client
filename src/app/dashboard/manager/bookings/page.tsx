
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface MenuItem {
  name: string;
  description?: string;
  category?: string;
  image?: string;
}

interface PackageDetails {
  name: string;
  description?: string;
  image?: string;
  category?: string;
  pricePerPerson?: number;
  minimumGuests?: number;
  menu?: MenuItem[];
  additionalInfo?: string;
}

interface Booking {
  _id: string;
  packageName: string;
  customerName: string;
  customerEmail?: string;
  eventDate: string;
  eventType: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  specialRequirements?: string;
  packageDetails?: PackageDetails | null;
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
  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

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

      setSelectedBooking(null);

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
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className="rounded-lg bg-orange-500 px-3 py-2 font-medium text-white transition duration-200 hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                        >
                          Details
                        </button>

                        {booking.status === "Requested" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingStatus(
                                  booking._id,
                                  "Confirmed"
                                )
                              }
                              className="rounded-lg bg-green-600 px-3 py-2 font-medium text-white transition duration-200 hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                            >
                              Accept
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateBookingStatus(
                                  booking._id,
                                  "Rejected"
                                )
                              }
                              className="rounded-lg bg-red-600 px-3 py-2 font-medium text-white transition duration-200 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="booking-details-title"
                className="text-xl font-bold text-gray-900"
              >
                Booking Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                &times;
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Customer Information
                </h3>

                <div className="grid gap-3 rounded-lg bg-orange-50 p-4 sm:grid-cols-2">
                  <p className="text-gray-700">
                    <span className="font-medium">Name:</span>{" "}
                    {selectedBooking.customerName}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Email:</span>{" "}
                    {selectedBooking.customerEmail || "Not available"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Event Information
                </h3>

                <div className="grid gap-3 rounded-lg bg-orange-50 p-4 sm:grid-cols-2">
                  <p className="text-gray-700">
                    <span className="font-medium">Event Type:</span>{" "}
                    {selectedBooking.eventType}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Event Date:</span>{" "}
                    {new Date(
                      selectedBooking.eventDate
                    ).toLocaleDateString()}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Location:</span>{" "}
                    {selectedBooking.location}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Guests:</span>{" "}
                    {selectedBooking.guestCount}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Total Amount:</span>{" "}
                    ৳{selectedBooking.totalAmount.toLocaleString("en-BD")}
                  </p>

                  <p className="text-gray-700">
                    <span className="font-medium">Status:</span>{" "}
                    {selectedBooking.status}
                  </p>
                </div>

                <div className="mt-3 rounded-lg bg-orange-50 p-4">
                  <p className="mb-1 font-medium text-gray-900">
                    Special Requirements
                  </p>
                  <p className="text-gray-700">
                    {selectedBooking.specialRequirements ||
                      "No special requirements"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Package Information
                </h3>

                {selectedBooking.packageDetails ? (
                  <div className="space-y-4">
                    {selectedBooking.packageDetails.image && (
                      <Image
                        src={selectedBooking.packageDetails.image}
                        alt={selectedBooking.packageDetails.name}
                        width={800}
                        height={400}
                        unoptimized
                        className="max-h-64 w-full rounded-lg object-cover"
                      />
                    )}

                    <div className="rounded-lg bg-orange-50 p-4">
                      <h4 className="mb-2 text-lg font-semibold text-gray-900">
                        {selectedBooking.packageDetails.name}
                      </h4>

                      <p className="mb-3 text-gray-700">
                        {selectedBooking.packageDetails.description ||
                          "No description available"}
                      </p>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <p className="text-gray-700">
                          <span className="font-medium">Category:</span>{" "}
                          {selectedBooking.packageDetails.category || "N/A"}
                        </p>

                        <p className="text-gray-700">
                          <span className="font-medium">Price Per Person:</span>{" "}
                          ৳
                          {selectedBooking.packageDetails.pricePerPerson?.toLocaleString(
                            "en-BD"
                          ) ?? "N/A"}
                        </p>

                        <p className="text-gray-700">
                          <span className="font-medium">Minimum Guests:</span>{" "}
                          {selectedBooking.packageDetails.minimumGuests ??
                            "N/A"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 font-semibold text-gray-900">
                        Package Menu
                      </h4>

                      {selectedBooking.packageDetails.menu &&
                      selectedBooking.packageDetails.menu.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                          {selectedBooking.packageDetails.menu.map(
                            (item, index) => (
                              <div
                                key={`${item.name}-${index}`}
                                className="overflow-hidden rounded-lg border border-gray-200"
                              >
                                {item.image && (
                                  <Image
                                    src={item.image}
                                    alt={item.name}
                                    width={400}
                                    height={220}
                                    unoptimized
                                    className="h-40 w-full object-cover"
                                  />
                                )}

                                <div className="p-3">
                                  <h5 className="font-semibold text-gray-900">
                                    {item.name}
                                  </h5>

                                  {item.category && (
                                    <p className="text-sm text-orange-600">
                                      {item.category}
                                    </p>
                                  )}

                                  {item.description && (
                                    <p className="mt-1 text-sm text-gray-600">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="rounded-lg bg-orange-50 p-4 text-gray-600">
                          No menu information available.
                        </p>
                      )}
                    </div>

                    {selectedBooking.packageDetails.additionalInfo && (
                      <div className="rounded-lg bg-orange-50 p-4">
                        <h4 className="mb-2 font-semibold text-gray-900">
                          Additional Information
                        </h4>
                        <p className="text-gray-700">
                          {selectedBooking.packageDetails.additionalInfo}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="rounded-lg bg-orange-50 p-4 text-gray-600">
                    Package details are not available.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg bg-gray-200 px-5 py-2 font-medium text-gray-700 transition hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
