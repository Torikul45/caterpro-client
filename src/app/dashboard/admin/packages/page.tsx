"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface MenuItem {
  name: string;
  description: string;
  category: string;
  image?: string;
}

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
  menu?: MenuItem[];
  additionalInfo?: string;
  isActive?: boolean;
}

interface EditForm {
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minimumGuests: number;
  additionalInfo: string;
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPackage, setSelectedPackage] =
    useState<CateringPackage | null>(null);
  const [modalMode, setModalMode] = useState<"details" | "edit" | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [editMenu, setEditMenu] = useState<MenuItem[]>([]);
  const [saving, setSaving] = useState(false);

  const getToken = async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    return token;
  };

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
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load packages");
      }

      setPackages(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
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

  const categories = useMemo(
    () => [...new Set(packages.map((item) => item.category).filter(Boolean))],
    [packages]
  );

  const filteredPackages = useMemo(() => {
    const term = search.trim().toLowerCase();

    return packages.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        (item.managerId || "").toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive !== false) ||
        (statusFilter === "inactive" && item.isActive === false) ||
        item.approvalStatus === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [packages, search, categoryFilter, statusFilter]);

  const updateApproval = async (
    packageId: string,
    approvalStatus: "approved" | "rejected"
  ) => {
    try {
      const token = await getToken();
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
      toast.success(result.message || "Package approval updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const openDetails = (item: CateringPackage) => {
    setSelectedPackage(item);
    setModalMode("details");
  };

  const openEdit = (item: CateringPackage) => {
    setSelectedPackage(item);
    setEditForm({
      name: item.name,
      description: item.description,
      category: item.category,
      image: item.image || "",
      pricePerPerson: item.pricePerPerson,
      minimumGuests: item.minimumGuests,
      additionalInfo: item.additionalInfo || "",
    });
    setEditMenu(
      (item.menu || []).map((menuItem) => ({
        name: menuItem.name || "",
        description: menuItem.description || "",
        category: menuItem.category || "",
        image: menuItem.image || "",
      }))
    );
    setModalMode("edit");
  };

  const closeModal = () => {
    setSelectedPackage(null);
    setModalMode(null);
    setEditForm(null);
    setEditMenu([]);
  };

  const savePackage = async () => {
    if (!selectedPackage || !editForm) return;

    if (
      !editForm.name.trim() ||
      !editForm.description.trim() ||
      !editForm.category.trim() ||
      editForm.pricePerPerson <= 0 ||
      !Number.isInteger(editForm.minimumGuests) ||
      editForm.minimumGuests <= 0 ||
      editMenu.length === 0 ||
      editMenu.some(
        (item) =>
          !item.name.trim() ||
          !item.description.trim() ||
          !item.category.trim()
      )
    ) {
      toast.error("Please complete all required package and menu fields.");
      return;
    }

    try {
      setSaving(true);
      const token = await getToken();

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/admin/${selectedPackage._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...editForm,
            menu: editMenu,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update package");
      }

      await fetchPackages();
      closeModal();
      toast.success(result.message || "Package updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item: CateringPackage) => {
    try {
      const token = await getToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/admin/${item._id}/visibility`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: item.isActive === false }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update visibility");
      }

      await fetchPackages();
      toast.success(result.message || "Package visibility updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const deletePackage = async (item: CateringPackage) => {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${item.name}"?`
      )
    ) {
      return;
    }

    try {
      const token = await getToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/packages/admin/${item._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete package");
      }

      await fetchPackages();
      toast.success(result.message || "Package deleted successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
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
            Review, search, edit and manage catering packages.
          </p>
        </div>

        {!loading && !error && (
          <div className="mb-6 grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search package, category or manager..."
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        )}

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
        ) : filteredPackages.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-600">
            No packages match your search or filters.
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
                  <th className="p-4">Approval</th>
                  <th className="p-4">Visibility</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPackages.map((item) => (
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
                    <td className="p-4 text-gray-600">{item.category}</td>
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
                    <td className="p-4">
                      <span
                        className={
                          item.isActive === false
                            ? "rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                            : "rounded-full bg-green-100 px-3 py-1 text-sm text-green-700"
                        }
                      >
                        {item.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="space-y-2 p-4">
                      <button
                        onClick={() => openDetails(item)}
                        className="block whitespace-nowrap rounded-lg border border-orange-500 px-3 py-2 text-sm text-orange-700"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => openEdit(item)}
                        className="block whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-sm text-white"
                      >
                        Edit
                      </button>
                      {item.approvalStatus === "pending" && (
                        <>
                          <button
                            onClick={() => updateApproval(item._id, "approved")}
                            className="block whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-sm text-white"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateApproval(item._id, "rejected")}
                            className="block whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => toggleVisibility(item)}
                        className="block whitespace-nowrap rounded-lg bg-gray-700 px-3 py-2 text-sm text-white"
                      >
                        {item.isActive === false ? "Activate" : "Deactivate"}
                      </button>
                      <button
                        onClick={() => deletePackage(item)}
                        className="block whitespace-nowrap rounded-lg border border-red-500 px-3 py-2 text-sm text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {modalMode && selectedPackage && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {modalMode === "details" ? "Package Details" : "Edit Package"}
                </h2>
                <button
                  onClick={closeModal}
                  className="rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-100"
                >
                  Close
                </button>
              </div>

              {modalMode === "details" ? (
                <div className="space-y-5">
                  {selectedPackage.image && (
                    <Image
                      src={selectedPackage.image}
                      alt={selectedPackage.name}
                      width={900}
                      height={350}
                      unoptimized
                      className="h-56 w-full rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-semibold">
                      {selectedPackage.name}
                    </h3>
                    <p className="mt-2 text-gray-600">
                      {selectedPackage.description}
                    </p>
                  </div>
                  <div className="grid gap-3 rounded-lg bg-orange-50 p-4 sm:grid-cols-2">
                    <p>Category: {selectedPackage.category}</p>
                    <p>Price per person: ৳{selectedPackage.pricePerPerson}</p>
                    <p>Minimum guests: {selectedPackage.minimumGuests}</p>
                    <p>Manager ID: {selectedPackage.managerId || "—"}</p>
                    <p>Approval: {selectedPackage.approvalStatus}</p>
                    <p>
                      Visibility:{" "}
                      {selectedPackage.isActive === false ? "Inactive" : "Active"}
                    </p>
                  </div>
                  {selectedPackage.additionalInfo && (
                    <div>
                      <h4 className="font-semibold">Additional Information</h4>
                      <p className="mt-1 text-gray-600">
                        {selectedPackage.additionalInfo}
                      </p>
                    </div>
                  )}
                  <div>
                    <h4 className="mb-3 text-lg font-semibold">
                      Included Menu ({selectedPackage.menu?.length || 0})
                    </h4>
                    {selectedPackage.menu?.length ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {selectedPackage.menu.map((menuItem, index) => (
                          <div
                            key={`${menuItem.name}-${index}`}
                            className="overflow-hidden rounded-lg border border-gray-200"
                          >
                            {menuItem.image && (
                              <Image
                                src={menuItem.image}
                                alt={menuItem.name}
                                width={500}
                                height={250}
                                unoptimized
                                className="h-36 w-full object-cover"
                              />
                            )}
                            <div className="p-3">
                              <p className="font-semibold">{menuItem.name}</p>
                              <p className="mt-1 text-sm text-gray-600">
                                {menuItem.description}
                              </p>
                              <p className="mt-2 text-sm text-orange-700">
                                {menuItem.category}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">No menu items available.</p>
                    )}
                  </div>
                </div>
              ) : (
                editForm && (
                  <div className="space-y-4">
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">
                        Package Name
                      </span>
                      <input
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm({ ...editForm, name: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">
                        Description
                      </span>
                      <textarea
                        value={editForm.description}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            description: event.target.value,
                          })
                        }
                        rows={3}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">
                        Category
                      </span>
                      <input
                        value={editForm.category}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            category: event.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">
                        Package Image URL
                      </span>
                      <input
                        value={editForm.image}
                        onChange={(event) =>
                          setEditForm({ ...editForm, image: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1 block text-sm font-medium">
                          Price Per Person
                        </span>
                        <input
                          type="number"
                          min="1"
                          value={editForm.pricePerPerson}
                          onChange={(event) =>
                            setEditForm({
                              ...editForm,
                              pricePerPerson: Number(event.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-sm font-medium">
                          Minimum Guests
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={editForm.minimumGuests}
                          onChange={(event) =>
                            setEditForm({
                              ...editForm,
                              minimumGuests: Number(event.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2"
                        />
                      </label>
                    </div>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">
                        Additional Information
                      </span>
                      <textarea
                        value={editForm.additionalInfo}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            additionalInfo: event.target.value,
                          })
                        }
                        rows={2}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>

                    <div className="border-t border-gray-200 pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="font-semibold">Menu Items</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setEditMenu([
                              ...editMenu,
                              { name: "", description: "", category: "", image: "" },
                            ])
                          }
                          className="rounded-lg bg-orange-600 px-3 py-2 text-sm text-white"
                        >
                          Add Menu Item
                        </button>
                      </div>
                      {editMenu.map((menuItem, index) => (
                        <div
                          key={index}
                          className="mb-4 space-y-3 rounded-lg border border-gray-200 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-medium">Menu Item {index + 1}</p>
                            <button
                              type="button"
                              onClick={() =>
                                setEditMenu(
                                  editMenu.filter((_, itemIndex) => itemIndex !== index)
                                )
                              }
                              className="text-sm text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            placeholder="Menu item name"
                            value={menuItem.name}
                            onChange={(event) =>
                              setEditMenu(
                                editMenu.map((entry, itemIndex) =>
                                  itemIndex === index
                                    ? { ...entry, name: event.target.value }
                                    : entry
                                )
                              )
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                          />
                          <textarea
                            placeholder="Menu item description"
                            value={menuItem.description}
                            onChange={(event) =>
                              setEditMenu(
                                editMenu.map((entry, itemIndex) =>
                                  itemIndex === index
                                    ? { ...entry, description: event.target.value }
                                    : entry
                                )
                              )
                            }
                            rows={2}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                          />
                          <input
                            placeholder="Menu item category"
                            value={menuItem.category}
                            onChange={(event) =>
                              setEditMenu(
                                editMenu.map((entry, itemIndex) =>
                                  itemIndex === index
                                    ? { ...entry, category: event.target.value }
                                    : entry
                                )
                              )
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                          />
                          <input
                            placeholder="Menu item image URL (optional)"
                            value={menuItem.image || ""}
                            onChange={(event) =>
                              setEditMenu(
                                editMenu.map((entry, itemIndex) =>
                                  itemIndex === index
                                    ? { ...entry, image: event.target.value }
                                    : entry
                                )
                              )
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
                      <button
                        onClick={closeModal}
                        disabled={saving}
                        className="rounded-lg border border-gray-300 px-4 py-2"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={savePackage}
                        disabled={saving}
                        className="rounded-lg bg-orange-600 px-5 py-2 text-white disabled:opacity-60"
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
