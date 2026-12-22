"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface Booking {
  _id: string;
  customerId: string;
  managerId: string;
  customerName: string;
  customerEmail: string;
  managerName: string;
  managerEmail: string;
  packageName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  pricePerPerson?: number;
  totalAmount: number;
  specialRequirements?: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  reportedIssue?: string;
  reportedAt?: string;
  issueResolved?: boolean;
  issueResolvedAt?: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [actionError, setActionError] = useState("");
  const fetchBookings = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (paymentStatus) params.set("paymentStatus", paymentStatus);
      if (managerId.trim()) params.set("managerId", managerId.trim());
      if (eventDate) params.set("eventDate", eventDate);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/admin/all?${params.toString()}`,
        {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load bookings");
      }

      setBookings(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, managerId, eventDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchBookings]);

  const handleResolveIssue = async (booking: Booking) => {
    try {
      setActionError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/admin/${booking._id}/resolve-issue`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to resolve issue.");
      }
      toast.success("Booking issue resolved successfully.");

      setBookings((current) =>
        current.map((item) =>
          item._id === booking._id ? { ...item, issueResolved: true } : item,
        ),
      );

      setSelectedBooking((current) =>
        current ? { ...current, issueResolved: true } : current,
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to resolve issue.",
      );
    }
  };
  const handleCancelBooking = async (booking: Booking) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setActionError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/admin/${booking._id}/cancel`,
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

      toast.success("Booking cancelled successfully.");

      setBookings((current) =>
        current.map((item) =>
          item._id === booking._id ? { ...item, status: "Cancelled" } : item,
        ),
      );

      setSelectedBooking((current) =>
        current ? { ...current, status: "Cancelled" } : current,
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to cancel booking.",
      );
    }
  };
  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setManagerId("");
    setEventDate("");
  };

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Manage Bookings
          </h1>

          <p className="mt-3 text-gray-600">
            View and monitor customer bookings and event details.
          </p>
        </div>

        <div className="mb-6 grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Search customer, manager, package..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          >
            <option value="">All Booking Status</option>
            <option value="Requested">Requested</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Rejected">Rejected</option>
            <option value="Preparation">Preparation</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          >
            <option value="">All Payment Status</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>

          <input
            type="text"
            placeholder="Filter by Manager ID"
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />

          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />

          <button
            onClick={clearFilters}
            className="rounded-lg border border-orange-500 px-4 py-3 font-medium text-orange-600 transition hover:bg-orange-50"
          >
            Clear Filters
          </button>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Booking Records
          </h2>

          <p className="text-sm text-gray-600">Total: {bookings.length}</p>
        </div>

        {loading ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            Loading bookings...
          </p>
        ) : error ? (
          <div className="rounded-lg bg-white p-6">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                fetchBookings();
              }}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            No bookings found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-orange-100">
                <tr>
                  <th className="p-4">Package / Event</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Manager</th>
                  <th className="p-4">Event Date</th>
                  <th className="p-4">Guests</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Booking Status</th>
                  <th className="p-4">Payment Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id} className="border-t border-gray-100">
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {booking.packageName}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {booking.eventType}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {booking.location}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-gray-900">
                        {booking.customerName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.customerEmail}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-gray-900">
                        {booking.managerName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.managerEmail}
                      </p>
                    </td>

                    <td className="p-4 text-gray-600">
                      {new Date(booking.eventDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-gray-600">{booking.guestCount}</td>

                    <td className="p-4 font-medium text-gray-900">
                      ৳{booking.totalAmount}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
                        {booking.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          booking.paymentStatus === "Paid"
                            ? "rounded-full bg-green-100 px-3 py-1 text-sm text-green-700"
                            : "rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-700"
                        }
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Booking Details
                </h2>

                <button
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-lg px-3 py-2 text-gray-600 transition hover:bg-gray-100"
                >
                  Close
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-gray-500">Booking ID</p>
                  <p className="break-all font-medium text-gray-900">
                    {selectedBooking._id}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Package</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.packageName}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.customerName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedBooking.customerEmail}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Manager</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.managerName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedBooking.managerEmail}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Event Type</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.eventType}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Event Date</p>
                  <p className="font-medium text-gray-900">
                    {new Date(selectedBooking.eventDate).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Event Location</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.location}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Guest Count</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.guestCount}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Price Per Person</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.pricePerPerson != null
                      ? `৳${selectedBooking.pricePerPerson}`
                      : "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="font-medium text-gray-900">
                    ৳{selectedBooking.totalAmount}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Booking Status</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.status}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Payment Status</p>
                  <p className="font-medium text-gray-900">
                    {selectedBooking.paymentStatus}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-sm text-gray-500">Special Requirements</p>
                  <p className="whitespace-pre-wrap font-medium text-gray-900">
                    {selectedBooking.specialRequirements || "None provided"}
                  </p>
                </div>
                {selectedBooking.reportedIssue && (
                  <div className="sm:col-span-2 rounded-xl border border-orange-200 bg-orange-50 p-5">
                    <h3 className="font-bold text-gray-900">Reported Issue</h3>

                    <p className="mt-2 whitespace-pre-wrap text-gray-700">
                      {selectedBooking.reportedIssue}
                    </p>

                    <p className="mt-3 text-sm font-semibold text-orange-700">
                      {selectedBooking.issueResolved
                        ? "Resolved"
                        : "Under Review"}
                    </p>

                    {actionError && (
                      <p className="mt-2 text-sm text-red-600">{actionError}</p>
                    )}

                    {!selectedBooking.issueResolved && (
                      <button
                        onClick={() => handleResolveIssue(selectedBooking)}
                        className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-700"
                      >
                        Mark as Resolved
                      </button>
                    )}
                  </div>
                )}
                {actionError && (
                  <p className="sm:col-span-2 text-sm text-red-600">
                    {actionError}
                  </p>
                )}

                {selectedBooking.paymentStatus !== "Paid" &&
                  !["Completed", "Cancelled", "Rejected"].includes(
                    selectedBooking.status,
                  ) && (
                    <div className="sm:col-span-2">
                      <button
                        onClick={() => handleCancelBooking(selectedBooking)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
