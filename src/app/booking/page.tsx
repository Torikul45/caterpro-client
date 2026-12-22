
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function BookingForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const packageId = searchParams.get("packageId") || "";

  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!packageId) {
      setError("Package information is missing. Please select a package.");
      return;
    }

    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again to submit your booking.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            packageId,
            eventType,
            eventDate,
            location: eventLocation,
            guestCount: Number(guestCount),
            specialRequirements: specialRequest,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit booking request.");
      }

      router.push("/dashboard/customer/bookings");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldClassName =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition duration-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-16">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg transition duration-200 hover:shadow-xl md:p-10">
        <div className="mb-8 text-center">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Book Your Event
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Booking Details
          </h1>

          <p className="mt-3 text-gray-600">
            Provide your event information to request a catering service.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input type="hidden" name="packageId" value={packageId} />

          <div>
            <label
              htmlFor="eventType"
              className="mb-2 block font-semibold text-gray-700"
            >
              Event Type
            </label>

            <select
              id="eventType"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              required
              className={fieldClassName}
            >
              <option value="">Select Event Type</option>
              <option value="Wedding">Wedding</option>
              <option value="Birthday">Birthday</option>
              <option value="Corporate">Corporate</option>
              <option value="Graduation">Graduation</option>
              <option value="Outdoor">Outdoor</option>
              <option value="Family">Family</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="eventDate"
              className="mb-2 block font-semibold text-gray-700"
            >
              Event Date
            </label>

            <input
              id="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              required
              className={fieldClassName}
            />
          </div>

          <div>
            <label
              htmlFor="guestCount"
              className="mb-2 block font-semibold text-gray-700"
            >
              Number of Guests
            </label>

            <input
              id="guestCount"
              type="number"
              min="1"
              step="1"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              placeholder="Enter number of guests"
              required
              className={fieldClassName}
            />
          </div>

          <div>
            <label
              htmlFor="eventLocation"
              className="mb-2 block font-semibold text-gray-700"
            >
              Event Location
            </label>

            <input
              id="eventLocation"
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Enter event location"
              required
              className={fieldClassName}
            />
          </div>

          <div>
            <label
              htmlFor="specialRequest"
              className="mb-2 block font-semibold text-gray-700"
            >
              Special Requirements
            </label>

            <textarea
              id="specialRequest"
              rows={4}
              value={specialRequest}
              onChange={(e) => setSpecialRequest(e.target.value)}
              placeholder="Describe any special requirements..."
              className={fieldClassName}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Booking Request"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-orange-50">
          <p className="font-medium text-orange-600">Loading booking form...</p>
        </div>
      }
    >
      <BookingForm />
    </Suspense>
  );
}
