
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface CateringPackage {
  _id: string;
  name: string;
  category: string;
  pricePerPerson: number;
  minimumGuests: number;
  approvalStatus: string;
}

const getStatusClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadPackages = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/packages/my-packages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch packages");
        }

        if (!ignore) {
          setPackages(result.data || []);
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

    loadPackages();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDelete = async (packageId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this package?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setDeletingId(packageId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/${packageId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete package");
      }

      setPackages((previousPackages) =>
        previousPackages.filter((item) => item._id !== packageId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete package"
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Manage Packages
            </h1>
            <p className="mt-3 text-gray-600">
              Add and manage your catering packages.
            </p>
          </div>

          <Link
            href="/dashboard/manager/packages/add"
            className="rounded-lg bg-orange-600 px-6 py-3 text-center font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
          >
            Add New Package
          </Link>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg bg-red-50 p-4 text-red-600"
          >
            {error}
          </p>
        )}

        <div className="mt-8 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          {loading ? (
            <div
              role="status"
              aria-label="Loading packages"
              className="flex items-center justify-center gap-3 py-10 text-gray-600"
            >
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
              <span>Loading packages...</span>
            </div>
          ) : error && packages.length === 0 ? (
            <p className="py-10 text-center text-gray-600">
              Unable to load packages.
            </p>
          ) : packages.length === 0 ? (
            <p className="py-10 text-center text-gray-600">
              You have not added any packages yet.
            </p>
          ) : (
            <table className="w-full min-w-250 text-left text-sm">
              <thead className="border-b bg-orange-50 text-gray-700">
                <tr>
                  <th className="p-4">Package Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price Per Person</th>
                  <th className="p-4">Minimum Guests</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {packages.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-gray-100 transition-colors duration-200 hover:bg-orange-50"
                  >
                    <td className="p-4 font-medium text-gray-900">
                      {item.name}
                    </td>
                    <td className="p-4">{item.category}</td>
                    <td className="p-4">৳{item.pricePerPerson}</td>
                    <td className="p-4">{item.minimumGuests}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(item.approvalStatus)}`}
                      >
                        {item.approvalStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/dashboard/manager/packages/${item._id}/edit`}
                          className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white transition hover:bg-blue-700"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                          className="rounded-lg bg-red-600 px-3 py-2 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === item._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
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
