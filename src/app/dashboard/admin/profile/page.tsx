
"use client";

import { useState } from "react";
import { useSession, authClient } from "@/lib/auth-client";

export default function AdminProfilePage() {
  const { data: session, isPending } = useSession();

  const [name, setName] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { phone?: string })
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

    try {
      const result = await authClient.updateUser({
        name: profileName,
        image: profileImage,
        phone: profilePhone,
      } as Parameters<typeof authClient.updateUser>[0]);

      if (result.error) {
        throw new Error(result.error.message || "Failed to update profile");
      }

      setName(profileName);
      setImage(profileImage);
      setPhone(profilePhone);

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
          Admin Profile
        </h1>

        <p className="mb-8 text-gray-600">
          View and update your personal information.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block font-medium text-gray-800">
              Full Name
            </label>
            <input
              type="text"
              value={name ?? user?.name ?? ""}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClassName}
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-800">
              Email
            </label>
            <input
              type="email"
              value={user?.email ?? ""}
              readOnly
              className="w-full rounded-lg border border-gray-200 bg-gray-100 p-3 text-gray-600 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-800">
              Contact Number
            </label>
            <input
              type="tel"
              value={phone ?? user?.phone ?? ""}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-800">
              Profile Image URL
            </label>
            <input
              type="url"
              value={image ?? user?.image ?? ""}
              onChange={(e) => setImage(e.target.value)}
              className={inputClassName}
              placeholder="Enter profile image URL"
            />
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
