
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface Payment {
  _id: string;
  packageName: string;
  customerName: string;
  amount: number;
  transactionId: string;
  paymentMethod: string;
  status: string;
  paymentDate: string;
}

interface AwaitingPayment {
  _id: string;
  packageName: string;
  customerName: string;
  customerEmail?: string;
  eventDate: string;
  guestCount: number;
  pricePerPerson: number;
  totalAmount: number;
  paymentStatus: string;
}

const getStatusClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case "paid":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "failed":
      return "bg-red-100 text-red-700";
    case "refunded":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [awaitingPayments, setAwaitingPayments] = useState<
    AwaitingPayment[]
  >([]);
  const [awaitingPaymentAmount, setAwaitingPaymentAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/manager/payments/history`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load payments");
        }

        const paymentRecords: Payment[] = (result.data || []).map(
          (payment: Payment) => ({
            _id: payment._id,
            packageName: payment.packageName || "—",
            customerName: payment.customerName || "Unknown",
            amount: Number(payment.amount) || 0,
            transactionId: payment.transactionId || "—",
            paymentMethod: payment.paymentMethod || "—",
            status: payment.status || "Unknown",
            paymentDate: payment.paymentDate || "",
          })
        );

        const awaitingRecords: AwaitingPayment[] = (
          result.awaitingPayments || []
        ).map((booking: AwaitingPayment) => ({
          _id: booking._id,
          packageName: booking.packageName || "—",
          customerName: booking.customerName || "Unknown",
          customerEmail: booking.customerEmail || "",
          eventDate: booking.eventDate || "",
          guestCount: Number(booking.guestCount) || 0,
          pricePerPerson: Number(booking.pricePerPerson) || 0,
          totalAmount: Number(booking.totalAmount) || 0,
          paymentStatus: booking.paymentStatus || "Pending",
        }));

        setPayments(paymentRecords);
        setAwaitingPayments(awaitingRecords);
        setAwaitingPaymentAmount(
          Number(result.awaitingPaymentAmount) || 0
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const totalReceived = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + payment.amount, 0);

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Payment History
        </h1>

        <p className="mb-8 text-gray-600">
          View payments received and completed events awaiting customer payment.
        </p>

        {loading ? (
          <div
            role="status"
            aria-label="Loading payment history"
            className="flex items-center justify-center gap-3 rounded-xl bg-white p-10 text-gray-600 shadow-sm"
          >
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
            <span>Loading payment history...</span>
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl bg-white p-6 text-red-600 shadow-sm"
          >
            {error}
          </p>
        ) : (
          <>
            <div className="mb-8 grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Revenue Received
                </p>
                <p className="mt-2 text-2xl font-bold text-green-700">
                  ৳{totalReceived.toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Pending Payments
                </p>
                <p className="mt-2 text-2xl font-bold text-yellow-600">
                  ৳{pendingAmount.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Completed Bookings Awaiting Payment
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Completed catering events for which customers have not paid yet.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-yellow-100 px-4 py-2 text-sm font-semibold text-yellow-700">
                  {awaitingPayments.length} Awaiting Payment
                </span>
              </div>

              <div className="mb-5 rounded-lg bg-orange-50 p-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Amount Awaiting Payment
                </p>
                <p className="mt-1 text-2xl font-bold text-orange-700">
                  ৳{awaitingPaymentAmount.toLocaleString()}
                </p>
              </div>

              {awaitingPayments.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-5 text-center text-gray-600">
                  No completed bookings are awaiting payment.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-225 text-left">
                    <thead className="bg-orange-100">
                      <tr>
                        <th className="p-4">Package</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Event Date</th>
                        <th className="p-4">Guests</th>
                        <th className="p-4">Price Per Person</th>
                        <th className="p-4">Total Amount</th>
                        <th className="p-4">Payment Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {awaitingPayments.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-t border-gray-100 transition-colors duration-200 hover:bg-orange-50"
                        >
                          <td className="p-4 font-medium text-gray-900">
                            {booking.packageName}
                          </td>
                          <td className="p-4">
                            <p>{booking.customerName}</p>
                            {booking.customerEmail && (
                              <p className="text-xs text-gray-500">
                                {booking.customerEmail}
                              </p>
                            )}
                          </td>
                          <td className="p-4">
                            {booking.eventDate
                              ? new Date(
                                  booking.eventDate
                                ).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="p-4">{booking.guestCount}</td>
                          <td className="p-4">
                            ৳{booking.pricePerPerson.toLocaleString()}
                          </td>
                          <td className="p-4 font-semibold text-gray-900">
                            ৳{booking.totalAmount.toLocaleString()}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(booking.paymentStatus)}`}
                            >
                              {booking.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Payment Records
              </h2>

              {payments.length === 0 ? (
                <p className="rounded-xl bg-white p-6 text-gray-600 shadow-sm">
                  No payment records found.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl bg-white shadow-md">
                  <table className="w-full min-w-225 text-left">
                    <thead className="bg-orange-100">
                      <tr>
                        <th className="p-4">Package</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Payment Method</th>
                        <th className="p-4">Transaction ID</th>
                        <th className="p-4">Payment Status</th>
                        <th className="p-4">Payment Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {payments.map((payment) => (
                        <tr
                          key={payment._id}
                          className="border-t border-gray-100 transition-colors duration-200 hover:bg-orange-50"
                        >
                          <td className="p-4">{payment.packageName}</td>
                          <td className="p-4">{payment.customerName}</td>
                          <td className="p-4 font-medium text-gray-900">
                            ৳{payment.amount.toLocaleString()}
                          </td>
                          <td className="p-4">{payment.paymentMethod}</td>
                          <td className="p-4">{payment.transactionId}</td>
                          <td className="p-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(payment.status)}`}
                            >
                              {payment.status}
                            </span>
                          </td>
                          <td className="p-4">
                            {payment.paymentDate
                              ? new Date(
                                  payment.paymentDate
                                ).toLocaleDateString()
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
