
"use client";

import Image from "next/image";
import { useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";

type UserWithPhone = {
  phone?: string;
};

export default function CustomerProfilePage() {
  const { data: session, isPending } = useSession();

  const [name, setName] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & UserWithPhone)
    | undefined;

  const profileName = name ?? session?.user.name ?? "";
  const profileImage = image ?? session?.user.image ?? "";
  const profilePhone = phone ?? user?.phone ?? "";

  const inputClassName =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition duration-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { error: updateError } = await authClient.updateUser({
        name: profileName,
        image: profileImage || undefined,
        phone: profilePhone,
      } as Parameters<typeof authClient.updateUser>[0]);

      if (updateError) {
        throw new Error(updateError.message || "Profile update failed.");
      }

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-orange-50">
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
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm transition duration-200 hover:shadow-md sm:p-8">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>

        <p className="mt-3 text-gray-600">
          View and update your profile information.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block font-medium text-gray-700"
            >
              Full Name
            </label>

            <input
              id="profile-name"
              name="name"
              type="text"
              autoComplete="name"
              value={profileName}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 block font-medium text-gray-700"
            >
              Email Address
            </label>

            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              value={session?.user.email || ""}
              readOnly
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-2 block font-medium text-gray-700"
            >
              Contact Number
            </label>

            <input
              id="profile-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={profilePhone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your contact number"
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="profile-image"
              className="mb-2 block font-medium text-gray-700"
            >
              Profile Image URL
            </label>

            <input
              id="profile-image"
              name="image"
              type="url"
              value={profileImage}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Enter profile image URL"
              className={inputClassName}
            />
          </div>

          {profileImage && (
            <div>
              <p className="mb-2 font-medium text-gray-700">
                Profile Image Preview
              </p>

              <div className="relative h-24 w-24 overflow-hidden rounded-full border border-gray-200">
                <Image
                  src={profileImage}
                  alt="Profile preview"
                  fill
                  unoptimized
                  referrerPolicy="no-referrer"
                  sizes="96px"
                  loading="eager"
                  className="object-cover"
                />
              </div>
            </div>
          )}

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
            className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
