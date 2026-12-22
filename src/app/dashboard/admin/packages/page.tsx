
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image?: string;
  pricePerPerson: number;
  minimumGuests: number;
  approvalStatus: "pending" | "approved" | "rejected";
  managerId: string;
  createdAt: string;
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPackages = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/admin/all`,
        {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load packages");
      }

      setPackages(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadPackages = async () => {
      await fetchPackages();
    };

    loadPackages();
  }, [fetchPackages]);

  const updateApproval = async (
    packageId: string,
    approvalStatus: "approved" | "rejected"
  ) => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/admin/${packageId}/approval`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ approvalStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update package approval");
      }

      await fetchPackages();
      toast.success(result.message);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  };

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Manage Packages
          </h1>

          <p className="mt-3 text-gray-600">
            Review catering packages and approve or reject manager submissions.
          </p>
        </div>

        {loading ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            Loading packages...
          </p>
        ) : error ? (
          <div className="rounded-lg bg-white p-6">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                fetchPackages();
              }}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : packages.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            No packages found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-orange-100">
                <tr>
                  <th className="p-4">Package</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price Per Person</th>
                  <th className="p-4">Minimum Guests</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {packages.map((item) => (
                  <tr key={item._id} className="border-t border-gray-100">
                    <td className="p-4">
                      <div className="flex min-w-52 items-center gap-3">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={64}
                            height={64}
                            unoptimized
                            className="h-16 w-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-orange-100 text-xs text-orange-700">
                            No Image
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-gray-900">
                            {item.name}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.category}
                    </td>

                    <td className="p-4 text-gray-600">
                      ৳{item.pricePerPerson}
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.minimumGuests}
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          item.approvalStatus === "approved"
                            ? "rounded-full bg-green-100 px-3 py-1 text-sm text-green-700"
                            : item.approvalStatus === "rejected"
                              ? "rounded-full bg-red-100 px-3 py-1 text-sm text-red-700"
                              : "rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-700"
                        }
                      >
                        {item.approvalStatus}
                      </span>
                    </td>

                    <td className="p-4 text-gray-600">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="space-y-2 p-4">
                      {item.approvalStatus === "pending" && (
                        <>
                          <button
                            onClick={() =>
                              updateApproval(item._id, "approved")
                            }
                            className="block whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-sm text-white"
                          >
                            Approve
                          </button>

                          <button
                            onClick={() =>
                              updateApproval(item._id, "rejected")
                            }
                            className="block whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
                          >
                            Reject
                          </button>
                        </>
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
