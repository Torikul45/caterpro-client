
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface Transaction {
  _id: string;
  bookingId?: string;
  packageName?: string;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  transactionId?: string;
  status: string;
  customerId?: string;
  managerId?: string;
  eventDate?: string;
  createdAt: string;
  updatedAt?: string;
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const fetchTransactions = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/admin/transactions`,
        {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load transactions");
      }

      setTransactions(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  const filteredTransactions = transactions.filter((transaction) =>
    status ? transaction.status === status : true
  );

  const totalPaid = transactions
    .filter((transaction) => transaction.status === "Paid")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Payment Transactions
          </h1>

          <p className="mt-3 text-gray-600">
            View and monitor all customer payment transactions.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Transactions
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {transactions.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Successful Payments
            </p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              ৳{totalPaid.toLocaleString("en-BD")}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <label
            htmlFor="payment-status"
            className="mb-2 block font-medium text-gray-700"
          >
            Filter by Payment Status
          </label>

          <select
            id="payment-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 sm:max-w-xs"
          >
            <option value="">All Payment Status</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Transaction Records
          </h2>

          <p className="text-sm text-gray-600">
            Showing: {filteredTransactions.length}
          </p>
        </div>

        {loading ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            Loading transactions...
          </p>
        ) : error ? (
          <div className="rounded-lg bg-white p-6">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                fetchTransactions();
              }}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            No transactions found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-orange-100">
                <tr>
                  <th className="p-4">Package</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Payment Status</th>
                  <th className="p-4">Payment Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="border-t border-gray-100"
                  >
                    <td className="p-4 font-semibold text-gray-900">
                      {transaction.packageName || "—"}
                    </td>

                    <td className="p-4 font-medium text-gray-900">
                      ৳{Number(transaction.amount || 0).toLocaleString("en-BD")}
                    </td>

                    <td className="p-4 text-gray-700">
                      {transaction.paymentMethod || "—"}
                    </td>

                    <td className="p-4 text-sm text-gray-600">
                      {transaction.transactionId || "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          transaction.status === "Paid"
                            ? "bg-green-100 text-green-700"
                            : transaction.status === "Failed"
                              ? "bg-red-100 text-red-700"
                              : transaction.status === "Refunded"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>

                    <td className="p-4 text-gray-600">
                      {formatDate(transaction.createdAt)}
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
