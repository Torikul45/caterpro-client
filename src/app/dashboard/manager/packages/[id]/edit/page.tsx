
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface MenuItem {
  name: string;
  description: string;
  category: string;
  image: string;
}

interface Category {
  _id: string;
  name: string;
}

interface CateringPackage {
  _id: string;
  name: string;
  category: string;
  description: string;
  additionalInfo?: string;
  image: string;
  pricePerPerson: number;
  minimumGuests: number;
  menu: MenuItem[];
}

export default function EditPackagePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const packageId = params.id;

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    additionalInfo: "",
    image: "",
    pricePerPerson: "",
    minimumGuests: "",
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        setCategoryError("");

        const [categoryResponse, tokenResult] = await Promise.all([
          fetch(`${API_URL}/categories`, { cache: "no-store" }),
          authClient.token(),
        ]);

        const categoryResult = await categoryResponse.json();

        if (!categoryResponse.ok) {
          throw new Error(
            categoryResult.message || "Failed to load categories."
          );
        }

        const categoryList: Category[] = Array.isArray(categoryResult)
          ? categoryResult
          : categoryResult.data || [];

        if (!ignore) {
          setCategories(categoryList);
        }

        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again.");
        }

        const packageResponse = await fetch(
          `${API_URL}/packages/my-packages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const packageResult = await packageResponse.json();

        if (!packageResponse.ok) {
          throw new Error(
            packageResult.message || "Failed to load your packages."
          );
        }

        const packageList: CateringPackage[] = packageResult.data || [];

        const selectedPackage = packageList.find(
          (item) => item._id === packageId
        );

        if (!selectedPackage) {
          throw new Error("Package not found or you do not own this package.");
        }

        if (!ignore) {
          setFormData({
            name: selectedPackage.name || "",
            category: selectedPackage.category || "",
            description: selectedPackage.description || "",
            additionalInfo: selectedPackage.additionalInfo || "",
            image: selectedPackage.image || "",
            pricePerPerson: String(selectedPackage.pricePerPerson ?? ""),
            minimumGuests: String(selectedPackage.minimumGuests ?? ""),
          });

          setMenuItems(
            Array.isArray(selectedPackage.menu) &&
              selectedPackage.menu.length > 0
              ? selectedPackage.menu.map((item) => ({
                  name: item.name || "",
                  description: item.description || "",
                  category: item.category || "",
                  image: item.image || "",
                }))
              : [{ name: "", description: "", category: "", image: "" }]
          );
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load package."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
          setCategoryLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [API_URL, packageId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleMenuChange = (
    index: number,
    field: keyof MenuItem,
    value: string
  ) => {
    setMenuItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addMenuItem = () => {
    setMenuItems((previous) => [
      ...previous,
      { name: "", description: "", category: "", image: "" },
    ]);
  };

  const removeMenuItem = (index: number) => {
    setMenuItems((previous) => previous.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (!categories.some((category) => category.name === formData.category)) {
        throw new Error("Please select a valid package category.");
      }

      const validMenuItems = menuItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        category: item.category.trim(),
        image: item.image.trim(),
      }));

      if (
        validMenuItems.length === 0 ||
        validMenuItems.some(
          (item) => !item.name || !item.description || !item.category
        )
      ) {
        throw new Error(
          "Please complete the name, description and category of every menu item."
        );
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/packages/${packageId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          pricePerPerson: Number(formData.pricePerPerson),
          minimumGuests: Number(formData.minimumGuests),
          menu: validMenuItems,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update package.");
      }

      router.push("/dashboard/manager/packages");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-gray-600">Loading package details...</p>
      </section>
    );
  }

  if (error && !formData.name) {
    return (
      <section className="min-h-screen bg-orange-50 px-4 py-12">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
          <p role="alert" className="mb-6 text-red-600">
            {error}
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard/manager/packages")}
            className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
          >
            Back to Packages
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Edit Catering Package
        </h1>

        <p className="mb-8 text-gray-600">
          Update your catering package information and menu items.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block font-medium">Package Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter package name"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={(e) =>
                setFormData((previous) => ({
                  ...previous,
                  category: e.target.value,
                }))
              }
              required
              disabled={categoryLoading || categories.length === 0}
              className="w-full rounded-lg border bg-white p-3 disabled:bg-gray-100"
            >
              <option value="">
                {categoryLoading ? "Loading categories..." : "Select category"}
              </option>

              {categories.map((category) => (
                <option key={category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>

            {categoryError && (
              <p className="mt-2 text-sm text-red-600">{categoryError}</p>
            )}

            {!categoryLoading &&
              !categoryError &&
              categories.length === 0 && (
                <p className="mt-2 text-sm text-red-600">
                  No categories found. Please contact the administrator.
                </p>
              )}
          </div>

          <div>
            <label className="mb-2 block font-medium">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              className="w-full rounded-lg border p-3"
              placeholder="Describe your catering package"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Additional Information
            </label>
            <textarea
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-lg border p-3"
              placeholder="Enter additional information about your package"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Package Image URL
            </label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter image URL"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">
                Price Per Person
              </label>
              <input
                type="number"
                name="pricePerPerson"
                value={formData.pricePerPerson}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-lg border p-3"
                placeholder="Enter price"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Minimum Guests
              </label>
              <input
                type="number"
                name="minimumGuests"
                value={formData.minimumGuests}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-lg border p-3"
                placeholder="Enter minimum guests"
              />
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <label className="font-medium">Menu Items</label>

              <button
                type="button"
                onClick={addMenuItem}
                className="rounded-lg bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-200"
              >
                + Add Menu Item
              </button>
            </div>

            <div className="space-y-5">
              {menuItems.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">
                      Menu Item {index + 1}
                    </h3>

                    {menuItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMenuItem(index)}
                        className="text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Item Name
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          handleMenuChange(index, "name", e.target.value)
                        }
                        required
                        className="w-full rounded-lg border p-3"
                        placeholder="Enter item name"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Description
                      </label>
                      <textarea
                        value={item.description}
                        onChange={(e) =>
                          handleMenuChange(index, "description", e.target.value)
                        }
                        required
                        rows={2}
                        className="w-full rounded-lg border p-3"
                        placeholder="Describe this menu item"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Category
                      </label>
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          handleMenuChange(index, "category", e.target.value)
                        }
                        required
                        className="w-full rounded-lg border p-3"
                        placeholder="Enter item category"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Item Image URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={item.image}
                        onChange={(e) =>
                          handleMenuChange(index, "image", e.target.value)
                        }
                        className="w-full rounded-lg border p-3"
                        placeholder="Enter image URL"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              disabled={saving || categoryLoading || categories.length === 0}
              className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {saving ? "Updating..." : "Update Package"}
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg border px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
