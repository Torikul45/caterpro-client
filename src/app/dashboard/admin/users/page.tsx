"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessImage?: string;
  isActive: boolean;
  createdAt: string;
}

interface ManagerPackage {
  _id: string;
  managerId: string;
  name: string;
  category?: string;
  pricePerPerson: number;
  minimumGuests: number;
  approvalStatus: string;
  isActive: boolean;
}

interface ManagerBooking {
  _id: string;
  packageName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [managerPackages, setManagerPackages] = useState<ManagerPackage[]>([]);
  const [managerBookings, setManagerBookings] = useState<ManagerBooking[]>([]);
  const [managerDetailsLoading, setManagerDetailsLoading] = useState(false);
  const [managerDetailsError, setManagerDetailsError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load users");
      }

      setUsers(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      await fetchUsers();
    };

    loadUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (!selectedUser || selectedUser.role !== "manager") {
      return;
    }

    let cancelled = false;

    const fetchManagerDetails = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again.",
          );
        }

        if (cancelled) return;

        setManagerDetailsLoading(true);
        setManagerDetailsError("");
        setManagerPackages([]);
        setManagerBookings([]);

        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const headers = { Authorization: `Bearer ${token}` };

        const [packagesResponse, bookingsResponse] = await Promise.all([
          fetch(`${apiUrl}/packages/admin/all`, { headers }),
          fetch(
            `${apiUrl}/bookings/admin/all?managerId=${encodeURIComponent(selectedUser._id)}`,
            { headers },
          ),
        ]);

        const [packagesResult, bookingsResult] = await Promise.all([
          packagesResponse.json(),
          bookingsResponse.json(),
        ]);

        if (!packagesResponse.ok) {
          throw new Error(
            packagesResult.message || "Failed to load manager packages",
          );
        }

        if (!bookingsResponse.ok) {
          throw new Error(
            bookingsResult.message || "Failed to load manager bookings",
          );
        }

        if (!cancelled) {
          const packages = (packagesResult.data || []) as ManagerPackage[];

          setManagerPackages(
            packages.filter(
              (item) => String(item.managerId) === String(selectedUser._id),
            ),
          );

          setManagerBookings((bookingsResult.data || []) as ManagerBooking[]);
        }
      } catch (err) {
        if (!cancelled) {
          setManagerDetailsError(
            err instanceof Error
              ? err.message
              : "Failed to load manager details",
          );
        }
      } finally {
        if (!cancelled) {
          setManagerDetailsLoading(false);
        }
      }
    };

    fetchManagerDetails();

    return () => {
      cancelled = true;
    };
  }, [selectedUser]);

  const updateUserRole = async (userId: string, role: string) => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update user role");
      }

      await fetchUsers();
      toast.success(result.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const updateUserStatus = async (userId: string, isActive: boolean) => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update user status");
      }

      await fetchUsers();
      toast.success(result.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchTerm = search.trim().toLowerCase();

    return (
      user.name?.toLowerCase().includes(searchTerm) ||
      user.email?.toLowerCase().includes(searchTerm)
    );
  });

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Manage Users
          </h1>

          <p className="mt-3 text-gray-600">
            View customers and manage catering managers.
          </p>
        </div>

        {loading ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            Loading users...
          </p>
        ) : error ? (
          <div className="rounded-lg bg-white p-6">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                fetchUsers();
              }}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            No users found.
          </p>
        ) : (
          <>
            <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
              <label
                htmlFor="user-search"
                className="mb-2 block font-medium text-gray-700"
              >
                Search Customers by Name or Email
              </label>

              <input
                id="user-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Enter customer name or email..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
              />

              <p className="mt-2 text-sm text-gray-500">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>

            {filteredUsers.length === 0 ? (
              <p className="rounded-lg bg-white p-6 text-gray-600">
                No matching users found.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-orange-100">
                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Joined</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="border-t border-gray-100">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <Image
                                src={user.image}
                                alt={user.name}
                                width={40}
                                height={40}
                                unoptimized
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                                {user.name?.charAt(0).toUpperCase()}
                              </div>
                            )}

                            <span className="font-medium text-gray-900">
                              {user.name}
                            </span>
                          </div>
                        </td>

                        <td className="p-4 text-gray-600">{user.email}</td>

                        <td className="p-4 text-gray-600">
                          {user.phone || "N/A"}
                        </td>

                        <td className="p-4 capitalize">{user.role}</td>

                        <td className="p-4">
                          <span
                            className={
                              user.isActive
                                ? "rounded-full bg-green-100 px-3 py-1 text-sm text-green-700"
                                : "rounded-full bg-red-100 px-3 py-1 text-sm text-red-700"
                            }
                          >
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="p-4 text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>

                        <td className="space-y-2 p-4">
                          {(user.role === "customer" ||
                            user.role === "manager") && (
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="block whitespace-nowrap rounded-lg bg-gray-800 px-3 py-2 text-sm text-white"
                            >
                              View Details
                            </button>
                          )}

                          {user.role !== "admin" && (
                            <>
                              {user.role === "customer" && (
                                <>
                                  <button
                                    onClick={() =>
                                      updateUserRole(user._id, "manager")
                                    }
                                    className="block whitespace-nowrap rounded-lg bg-orange-600 px-3 py-2 text-sm text-white"
                                  >
                                    Authorize Manager
                                  </button>

                                  <button
                                    onClick={() =>
                                      updateUserRole(user._id, "admin")
                                    }
                                    className="block whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-sm text-white"
                                  >
                                    Authorize Admin
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() =>
                                  updateUserStatus(user._id, !user.isActive)
                                }
                                className={
                                  user.isActive
                                    ? "block whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
                                    : "block whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-sm text-white"
                                }
                              >
                                {user.isActive ? "Deactivate" : "Activate"}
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
          </>
        )}

        {selectedUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="customer-details-title"
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2
                  id="customer-details-title"
                  className="text-xl font-bold text-gray-900"
                >
                  {selectedUser.role === "manager"
                    ? "Manager Information"
                    : "Customer Information"}
                </h2>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-100"
                  aria-label="Close customer details"
                >
                  ✕
                </button>
              </div>

              <div className="mb-6 flex items-center gap-4">
                {selectedUser.image ? (
                  <Image
                    src={selectedUser.image}
                    alt={selectedUser.name}
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-2xl font-bold text-orange-700">
                    {selectedUser.name?.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedUser.name}
                  </h3>
                  <p className="text-sm text-gray-500">{selectedUser.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between gap-4 border-b pb-3">
                  <span className="text-gray-500">Phone</span>
                  <span className="text-right font-medium text-gray-900">
                    {selectedUser.phone || "N/A"}
                  </span>
                </div>

                {selectedUser.role === "manager" && (
                  <div className="space-y-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
                    <h3 className="font-semibold text-gray-900">
                      Business Information
                    </h3>

                    {selectedUser.businessImage && (
                      <Image
                        src={selectedUser.businessImage}
                        alt={selectedUser.businessName || "Business"}
                        width={120}
                        height={80}
                        unoptimized
                        className="h-20 w-30 rounded-lg object-cover"
                      />
                    )}

                    <p>
                      <span className="text-gray-500">Business Name: </span>
                      <span className="font-medium text-gray-900">
                        {selectedUser.businessName || "N/A"}
                      </span>
                    </p>

                    <p>
                      <span className="text-gray-500">Description: </span>
                      <span className="text-gray-900">
                        {selectedUser.businessDescription || "N/A"}
                      </span>
                    </p>

                    <p>
                      <span className="text-gray-500">Business Phone: </span>
                      <span className="text-gray-900">
                        {selectedUser.businessPhone || "N/A"}
                      </span>
                    </p>

                    <p>
                      <span className="text-gray-500">Business Address: </span>
                      <span className="text-gray-900">
                        {selectedUser.businessAddress || "N/A"}
                      </span>
                    </p>
                  </div>
                )}

                {selectedUser.role === "manager" && (
                  <div className="space-y-5">
                    {managerDetailsLoading ? (
                      <p className="rounded-lg bg-gray-50 p-4 text-gray-600">
                        Loading manager packages and bookings...
                      </p>
                    ) : managerDetailsError ? (
                      <p className="rounded-lg bg-red-50 p-4 text-red-600">
                        {managerDetailsError}
                      </p>
                    ) : (
                      <>
                        <div className="rounded-lg border border-gray-200 p-4">
                          <h3 className="mb-3 font-semibold text-gray-900">
                            Manager Packages ({managerPackages.length})
                          </h3>

                          {managerPackages.length === 0 ? (
                            <p className="text-sm text-gray-500">
                              No packages found for this manager.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {managerPackages.map((item) => (
                                <div
                                  key={item._id}
                                  className="rounded-lg bg-gray-50 p-3"
                                >
                                  <p className="font-semibold text-gray-900">
                                    {item.name}
                                  </p>

                                  <p className="mt-1 text-sm text-gray-600">
                                    Category: {item.category || "N/A"}
                                  </p>

                                  <p className="text-sm text-gray-600">
                                    Price per person: ৳
                                    {Number(
                                      item.pricePerPerson || 0,
                                    ).toLocaleString()}
                                  </p>

                                  <p className="text-sm text-gray-600">
                                    Minimum guests: {item.minimumGuests}
                                  </p>

                                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                    <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">
                                      Approval: {item.approvalStatus || "N/A"}
                                    </span>

                                    <span
                                      className={`rounded-full px-3 py-1 ${
                                        item.isActive
                                          ? "bg-green-100 text-green-700"
                                          : "bg-red-100 text-red-700"
                                      }`}
                                    >
                                      {item.isActive ? "Active" : "Inactive"}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="rounded-lg border border-gray-200 p-4">
                          <h3 className="mb-3 font-semibold text-gray-900">
                            Manager Bookings ({managerBookings.length})
                          </h3>

                          {managerBookings.length === 0 ? (
                            <p className="text-sm text-gray-500">
                              No bookings found for this manager.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {managerBookings.map((booking) => (
                                <div
                                  key={booking._id}
                                  className="rounded-lg bg-gray-50 p-3"
                                >
                                  <p className="font-semibold text-gray-900">
                                    {booking.packageName || "N/A"}
                                  </p>

                                  <p className="mt-1 text-sm text-gray-600">
                                    Event: {booking.eventType || "N/A"}
                                  </p>

                                  <p className="text-sm text-gray-600">
                                    Date:{" "}
                                    {booking.eventDate
                                      ? new Date(
                                          booking.eventDate,
                                        ).toLocaleDateString()
                                      : "N/A"}
                                  </p>

                                  <p className="text-sm text-gray-600">
                                    Location: {booking.location || "N/A"}
                                  </p>

                                  <p className="text-sm text-gray-600">
                                    Guests: {booking.guestCount ?? "N/A"}
                                  </p>

                                  <p className="text-sm font-medium text-gray-900">
                                    Total: ৳
                                    {Number(
                                      booking.totalAmount || 0,
                                    ).toLocaleString()}
                                  </p>

                                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                    <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                                      Status: {booking.status || "N/A"}
                                    </span>

                                    <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">
                                      Payment: {booking.paymentStatus || "N/A"}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="flex justify-between gap-4 border-b pb-3">
                  <span className="text-gray-500">Role</span>
                  <span className="font-medium capitalize text-gray-900">
                    {selectedUser.role}
                  </span>
                </div>

                <div className="flex justify-between gap-4 border-b pb-3">
                  <span className="text-gray-500">Account Status</span>
                  <span
                    className={
                      selectedUser.isActive
                        ? "font-medium text-green-700"
                        : "font-medium text-red-700"
                    }
                  >
                    {selectedUser.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Joined</span>
                  <span className="text-right font-medium text-gray-900">
                    {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="mt-7 w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
