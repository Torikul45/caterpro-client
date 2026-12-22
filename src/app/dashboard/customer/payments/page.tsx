
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface Payment {
  _id: string;
  packageName: string;
  amount: number;
  transactionId: string;
  status: string;
  createdAt: string;
}

const getStatusClass = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "paid") {
    return "bg-green-100 text-green-700";
  }

  if (normalizedStatus === "pending") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (normalizedStatus === "failed") {
    return "bg-red-100 text-red-700";
  }

  if (normalizedStatus === "refunded") {
    return "bg-blue-100 text-blue-700";
  }

  return "bg-gray-100 text-gray-700";
};

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchPayments = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again to view payment history.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payments/my-payments`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load payment history."
          );
        }

        if (!ignore) {
          setPayments(result.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPayments();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Payment History
        </h1>

        <p className="mt-3 text-gray-600">
          View your catering booking payment records.
        </p>

        <div className="mt-8 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
          {loading ? (
            <div
              role="status"
              aria-label="Loading payment history"
              className="flex flex-col items-center justify-center gap-4 py-10"
            >
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
              <p className="text-center text-gray-600">
                Loading payment history...
              </p>
            </div>
          ) : error ? (
            <p role="alert" className="py-10 text-center text-red-600">
              {error}
            </p>
          ) : payments.length === 0 ? (
            <p className="py-10 text-center text-gray-600">
              No payment history available.
            </p>
          ) : (
            <table className="w-full min-w-187.5 text-left text-sm">
              <thead className="border-b bg-orange-50 text-gray-700">
                <tr>
                  <th className="p-4 font-semibold">Package</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold">Transaction ID</th>
                  <th className="p-4 font-semibold">Payment Status</th>
                  <th className="p-4 font-semibold">Payment Date</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="border-b border-gray-100 transition duration-200 hover:bg-orange-50/70"
                  >
                    <td className="p-4 font-medium text-gray-900">
                      {payment.packageName}
                    </td>

                    <td className="p-4 font-semibold text-gray-900">
                      ৳{payment.amount.toLocaleString("en-BD")}
                    </td>

                    <td className="break-all p-4 text-gray-600">
                      {payment.transactionId}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(payment.status)}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="p-4 text-gray-600">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
