"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface Booking {
  _id: string;
  packageName: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  pricePerPerson: number;
  totalAmount: number;
  location: string;
  specialRequirements?: string;
  status: string;
  paymentStatus: string;
  reportedIssue?: string;
  issueResolved?: boolean;
}

const getStatusClass = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (["completed", "paid", "confirmed"].includes(normalizedStatus)) {
    return "bg-green-100 text-green-700";
  }

  if (["pending"].includes(normalizedStatus)) {
    return "bg-yellow-100 text-yellow-700";
  }

  if (["in progress", "preparation"].includes(normalizedStatus)) {
    return "bg-blue-100 text-blue-700";
  }

  if (
    ["cancelled", "rejected", "failed", "refunded"].includes(normalizedStatus)
  ) {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-700";
};

export default function BookingDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [issue, setIssue] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportSuccess, setReportSuccess] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchBooking = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again to view booking details.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load booking details.");
        }

        if (!ignore) {
          setBooking(result.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchBooking();
    }

    return () => {
      ignore = true;
    };
  }, [id]);

  const handlePayment = async () => {
    try {
      setPaying(true);
      setPaymentError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again to continue payment.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bookingId: id,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to start payment.");
      }

      if (!result.checkoutUrl) {
        throw new Error("Stripe Checkout URL was not received.");
      }

      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Payment could not be started.",
      );
      setPaying(false);
    }
  };
  const handleReportIssue = async () => {
    const trimmedIssue = issue.trim();

    if (!trimmedIssue) {
      setReportError("Please describe the issue.");
      return;
    }

    try {
      setReporting(true);
      setReportError("");
      setReportSuccess("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again to report an issue.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${id}/report-issue`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ issue: trimmedIssue }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to report booking issue.");
      }

      setBooking((current) =>
        current
          ? {
              ...current,
              reportedIssue: trimmedIssue,
              issueResolved: false,
            }
          : current,
      );

      setIssue("");
      setReportSuccess("Your issue has been reported successfully.");
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "Failed to report booking issue.",
      );
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading booking details"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-orange-50"
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
        <p className="text-gray-600">Loading booking details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <section className="min-h-screen bg-orange-50 px-6 py-16 text-center">
        <p role="alert" className="text-red-600">
          {error || "Booking not found."}
        </p>
        <Link
          href="/dashboard/customer/bookings"
          className="mt-6 inline-block rounded-lg font-semibold text-orange-600 transition duration-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          Back to My Bookings
        </Link>
      </section>
    );
  }

  const formatDate = (date: string) => new Date(date).toLocaleDateString();

  const formatAmount = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

  const details = [
    { label: "Package Name", value: booking.packageName },
    { label: "Event Type", value: booking.eventType },
    { label: "Event Date", value: formatDate(booking.eventDate) },
    { label: "Guest Count", value: booking.guestCount },
    {
      label: "Price Per Person",
      value: formatAmount(booking.pricePerPerson),
    },
    { label: "Total Amount", value: formatAmount(booking.totalAmount) },
    { label: "Event Location", value: booking.location },
    {
      label: "Special Requirements",
      value: booking.specialRequirements || "None",
    },
  ];

  const canPay =
    booking.status === "Completed" && booking.paymentStatus !== "Paid";

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Booking Details
        </h1>

        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label} className="min-w-0">
              <p className="text-sm text-gray-500">{detail.label}</p>
              <p className="mt-1 wrap-break-word font-semibold text-gray-900">
                {detail.value}
              </p>
            </div>
          ))}

          <div>
            <p className="text-sm text-gray-500">Booking Status</p>
            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getStatusClass(booking.status)}`}
            >
              {booking.status}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-500">Payment Status</p>
            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getStatusClass(booking.paymentStatus)}`}
            >
              {booking.paymentStatus}
            </span>
          </div>
        </div>

        {canPay && (
          <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Payment Due</h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Your catering service is completed. Please complete the full
              payment to settle this booking.
            </p>

            <p className="mt-3 text-xl font-bold text-orange-700">
              {formatAmount(booking.totalAmount)}
            </p>

            {paymentError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {paymentError}
              </p>
            )}

            <button
              type="button"
              onClick={handlePayment}
              disabled={paying}
              className="mt-5 w-full rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {paying ? "Redirecting to Stripe..." : "Pay Now"}
            </button>
          </div>
        )}
        {booking.reportedIssue ? (
          <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Reported Issue</h2>

            <p className="mt-3 text-sm leading-6 text-gray-700">
              {booking.reportedIssue}
            </p>

            <p className="mt-3 text-sm font-semibold text-orange-700">
              {booking.issueResolved ? "Resolved by Admin" : "Under Review"}
            </p>

            {reportSuccess && (
              <p role="status" className="mt-2 text-sm text-green-700">
                {reportSuccess}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">
              Report a Booking Issue
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              If you have any problem with this booking, describe it below.
            </p>

            <textarea
              value={issue}
              onChange={(event) => setIssue(event.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Describe your booking issue..."
              className="mt-4 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
            />

            {reportError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {reportError}
              </p>
            )}

            <button
              type="button"
              onClick={handleReportIssue}
              disabled={reporting || !issue.trim()}
              className="mt-4 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {reporting ? "Submitting..." : "Report Issue"}
            </button>
          </div>
        )}

        <Link
          href="/dashboard/customer/bookings"
          className="mt-8 inline-flex rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          Back to My Bookings
        </Link>
      </div>
    </section>
  );
}
