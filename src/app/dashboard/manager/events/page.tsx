
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface Event {
  _id: string;
  packageName: string;
  customerName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: string;
}

const getStatusClass = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "completed") {
    return "bg-green-100 text-green-700";
  }

  if (normalizedStatus === "in progress") {
    return "bg-blue-100 text-blue-700";
  }

  if (normalizedStatus === "preparation") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (normalizedStatus === "confirmed") {
    return "bg-orange-100 text-orange-700";
  }

  return "bg-gray-100 text-gray-700";
};

export default function ManagerEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchEvents = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/manager/events`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load events");
        }

        if (!ignore) {
          setEvents(result.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Something went wrong"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      ignore = true;
    };
  }, []);

  const updateEventStatus = async (
    eventId: string,
    status: string
  ) => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${eventId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update event");
      }

      setEvents((previous) =>
        previous.map((event) =>
          event._id === eventId ? { ...event, status } : event
        )
      );

      toast.success(result.message || `Event status updated to ${status}!`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  };

  const nextStatus: Record<string, string> = {
    Confirmed: "Preparation",
    Preparation: "In Progress",
    "In Progress": "Completed",
  };

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Events Management
        </h1>

        <p className="mb-8 text-gray-600">
          Track and update the progress of confirmed events.
        </p>

        {loading ? (
          <div
            role="status"
            aria-label="Loading events"
            className="flex flex-col items-center justify-center gap-4 rounded-xl bg-white p-10 shadow-sm"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
            <p className="text-gray-600">Loading events...</p>
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl bg-white p-6 text-red-600 shadow-sm"
          >
            {error}
          </p>
        ) : events.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-gray-600 shadow-sm">
            No events found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm transition duration-200 hover:shadow-md">
            <table className="w-full min-w-250 text-left text-sm">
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
                  <th className="p-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr
                    key={event._id}
                    className="border-t border-gray-100 transition duration-200 hover:bg-orange-50/70"
                  >
                    <td className="p-4 font-medium text-gray-900">
                      {event.packageName}
                    </td>

                    <td className="p-4 text-gray-700">
                      {event.customerName}
                    </td>

                    <td className="p-4 text-gray-700">
                      {event.eventType}
                    </td>

                    <td className="p-4 text-gray-600">
                      {new Date(event.eventDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-gray-700">
                      {event.location}
                    </td>

                    <td className="p-4 text-gray-700">
                      {event.guestCount}
                    </td>

                    <td className="p-4 font-medium text-gray-900">
                      ৳{event.totalAmount.toLocaleString("en-BD")}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(event.status)}`}
                      >
                        {event.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {nextStatus[event.status] && (
                        <button
                          type="button"
                          onClick={() =>
                            updateEventStatus(
                              event._id,
                              nextStatus[event.status]
                            )
                          }
                          className="whitespace-nowrap rounded-lg bg-orange-600 px-3 py-2 font-medium text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                        >
                          Mark as {nextStatus[event.status]}
                        </button>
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
