
"use client";

import { useState } from "react";
import { useSession, authClient } from "@/lib/auth-client";

type ManagerUser = {
  phone?: string;
  businessName?: string;
  businessDescription?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessImage?: string;
};

export default function ManagerProfilePage() {
  const { data: session, isPending } = useSession();

  const [name, setName] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState<string | null>(null);
  const [businessDescription, setBusinessDescription] = useState<string | null>(null);
  const [businessPhone, setBusinessPhone] = useState<string | null>(null);
  const [businessAddress, setBusinessAddress] = useState<string | null>(null);
  const [businessImage, setBusinessImage] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & ManagerUser)
    | undefined;

  const inputClassName =
    "w-full rounded-lg border border-gray-300 p-3 outline-none transition duration-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    const profileName = name ?? user?.name ?? "";
    const profileImage = image ?? user?.image ?? "";
    const profilePhone = phone ?? user?.phone ?? "";

    const profileBusinessName = businessName ?? user?.businessName ?? "";
    const profileBusinessDescription =
      businessDescription ?? user?.businessDescription ?? "";
    const profileBusinessPhone = businessPhone ?? user?.businessPhone ?? "";
    const profileBusinessAddress = businessAddress ?? user?.businessAddress ?? "";
    const profileBusinessImage = businessImage ?? user?.businessImage ?? "";

    try {
      const result = await authClient.updateUser({
        name: profileName,
        image: profileImage,
        phone: profilePhone,
        businessName: profileBusinessName,
        businessDescription: profileBusinessDescription,
        businessPhone: profileBusinessPhone,
        businessAddress: profileBusinessAddress,
        businessImage: profileBusinessImage,
      } as Parameters<typeof authClient.updateUser>[0]);

      if (result.error) {
        throw new Error(result.error.message || "Failed to update profile");
      }

      setName(profileName);
      setImage(profileImage);
      setPhone(profilePhone);
      setBusinessName(profileBusinessName);
      setBusinessDescription(profileBusinessDescription);
      setBusinessPhone(profileBusinessPhone);
      setBusinessAddress(profileBusinessAddress);
      setBusinessImage(profileBusinessImage);

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-3 bg-orange-50">
        <div
          role="status"
          aria-label="Loading profile"
          className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500"
        />
        <p className="text-sm font-medium text-gray-600">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm transition duration-200 hover:shadow-md sm:p-8">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Manager Profile
        </h1>

        <p className="mb-8 text-gray-600">
          View and update your personal and business information.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <h2 className="mb-5 text-xl font-semibold text-gray-900">
              Personal Information
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="manager-name" className="mb-2 block font-medium text-gray-800">
                  Full Name
                </label>
                <input
                  id="manager-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name ?? user?.name ?? ""}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="manager-email" className="mb-2 block font-medium text-gray-800">
                  Email
                </label>
                <input
                  id="manager-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={user?.email ?? ""}
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 p-3 text-gray-600 outline-none"
                />
              </div>

              <div>
                <label htmlFor="manager-phone" className="mb-2 block font-medium text-gray-800">
                  Contact Number
                </label>
                <input
                  id="manager-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone ?? user?.phone ?? ""}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="manager-image" className="mb-2 block font-medium text-gray-800">
                  Profile Image URL
                </label>
                <input
                  id="manager-image"
                  name="image"
                  type="url"
                  autoComplete="url"
                  value={image ?? user?.image ?? ""}
                  onChange={(e) => setImage(e.target.value)}
                  className={inputClassName}
                  placeholder="Enter profile image URL"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8">
            <h2 className="mb-5 text-xl font-semibold text-gray-900">
              Business Information
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="business-name" className="mb-2 block font-medium text-gray-800">
                  Business Name
                </label>
                <input
                  id="business-name"
                  name="businessName"
                  type="text"
                  autoComplete="organization"
                  value={businessName ?? user?.businessName ?? ""}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="business-description" className="mb-2 block font-medium text-gray-800">
                  Business Description
                </label>
                <textarea
                  id="business-description"
                  name="businessDescription"
                  autoComplete="off"
                  value={
                    businessDescription ?? user?.businessDescription ?? ""
                  }
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  rows={4}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="business-phone" className="mb-2 block font-medium text-gray-800">
                  Business Phone
                </label>
                <input
                  id="business-phone"
                  name="businessPhone"
                  type="tel"
                  autoComplete="tel"
                  value={businessPhone ?? user?.businessPhone ?? ""}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="business-address" className="mb-2 block font-medium text-gray-800">
                  Business Address
                </label>
                <input
                  id="business-address"
                  name="businessAddress"
                  type="text"
                  autoComplete="street-address"
                  value={businessAddress ?? user?.businessAddress ?? ""}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="business-image" className="mb-2 block font-medium text-gray-800">
                  Business Image URL
                </label>
                <input
                  id="business-image"
                  name="businessImage"
                  type="url"
                  autoComplete="url"
                  value={businessImage ?? user?.businessImage ?? ""}
                  onChange={(e) => setBusinessImage(e.target.value)}
                  className={inputClassName}
                  placeholder="Enter business image URL"
                />
              </div>
            </div>
          </div>

          {message && (
            <p role="status" className="text-sm font-medium text-green-600">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Updating...
              </span>
            ) : (
              "Update Profile"
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
