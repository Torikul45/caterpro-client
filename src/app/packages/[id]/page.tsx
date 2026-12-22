"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";

interface MenuItem {
  name: string;
  description: string;
  category: string;
  image?: string;
}

interface PackageManager {
  name: string;
  email: string;
  phone: string;
  image: string;
  businessName: string;
  businessDescription: string;
  businessPhone: string;
  businessAddress: string;
  businessImage: string;
}

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minimumGuests: number;
  menu: MenuItem[];
  manager?: PackageManager | null;
}

export default function PackageDetailsPage() {
  const { data: session, isPending } = useSession();

  const params = useParams();
  const id = params.id as string;

  const [item, setItem] = useState<CateringPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userRole = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    let ignore = false;

    const fetchPackageDetails = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/packages/${id}`,
        );

        if (!response.ok) {
          throw new Error("Package not found.");
        }

        const result = await response.json();

        if (!ignore) {
          setItem(result.data);
        }
      } catch {
        if (!ignore) {
          setError("Unable to load package details.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchPackageDetails();
    }

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3"
        role="status"
        aria-label="Loading package details"
      >
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
        <p className="text-gray-600">Loading package details...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6">
        <h1 className="text-2xl font-bold text-gray-900">Package Not Found</h1>
        <p className="text-gray-600">
          {error || "This package is not available."}
        </p>
        <Link
          href="/packages"
          className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-300 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
        >
          Back to Packages
        </Link>
      </div>
    );
  }

  const manager = item.manager;

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/packages"
          className="mb-8 inline-block font-semibold text-orange-600 transition duration-200 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
        >
          ← Back to Packages
        </Link>

        <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              width={1200}
              height={600}
              unoptimized
              loading="eager"
              className="h-auto w-full object-contain"
            />
          ) : (
            <div className="flex h-72 items-center justify-center bg-orange-100 text-7xl">
              🍽️
            </div>
          )}

          <div className="p-8 md:p-12">
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              {item.category}
            </p>

            <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              {item.name}
            </h1>

            <p className="mt-6 leading-8 text-gray-600">{item.description}</p>

            <div className="mt-8 grid gap-6 rounded-xl bg-orange-50 p-6 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-600">Price Per Person</p>
                <p className="mt-2 text-2xl font-bold text-orange-600">
                  ৳{item.pricePerPerson}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Minimum Guests</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {item.minimumGuests}
                </p>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="text-2xl font-bold text-gray-900">Menu Details</h2>

              {item.menu && item.menu.length > 0 ? (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {item.menu.map((menuItem, index) => (
                    <li
                      key={index}
                      className="overflow-hidden rounded-lg border border-gray-200 bg-white text-gray-700 transition duration-200 hover:border-orange-200 hover:shadow-sm"
                    >
                      {menuItem.image && (
                        <Image
                          src={menuItem.image}
                          alt={menuItem.name}
                          width={600}
                          height={400}
                          unoptimized
                          className="h-48 w-full object-cover"
                        />
                      )}

                      <div className="p-4">
                        <span className="mr-2 text-orange-600">✓</span>
                        <span className="font-semibold">{menuItem.name}</span>

                        <p className="mt-1 text-sm text-gray-600">
                          {menuItem.description}
                        </p>

                        <p className="mt-1 text-xs text-orange-600">
                          {menuItem.category}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-gray-600">
                  Menu details are not available.
                </p>
              )}
            </div>

            {manager && (
              <div className="mt-10 rounded-xl border border-orange-100 bg-orange-50 p-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Catering Manager Information
                </h2>

                <div className="mt-6 flex flex-col gap-6 sm:flex-row">
                  {(manager.businessImage || manager.image) && (
                    <Image
                      src={manager.businessImage || manager.image}
                      alt={
                        manager.businessName ||
                        manager.name ||
                        "Catering Manager"
                      }
                      width={160}
                      height={160}
                      unoptimized
                      className="h-32 w-32 rounded-xl object-cover"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    {manager.businessName && (
                      <h3 className="text-xl font-bold text-gray-900">
                        {manager.businessName}
                      </h3>
                    )}

                    {manager.name && (
                      <p className="mt-2 text-gray-700">
                        Manager: {manager.name}
                      </p>
                    )}

                    {manager.businessDescription && (
                      <p className="mt-3 leading-7 text-gray-600">
                        {manager.businessDescription}
                      </p>
                    )}

                    {manager.businessPhone && (
                      <p className="mt-3 text-sm text-gray-700">
                        Business Phone: {manager.businessPhone}
                      </p>
                    )}

                    {manager.businessAddress && (
                      <p className="mt-2 text-sm text-gray-700">
                        Business Address: {manager.businessAddress}
                      </p>
                    )}

                    {manager.email && (
                      <p className="mt-2 break-all text-sm text-gray-700">
                        Email: {manager.email}
                      </p>
                    )}

                    {!manager.businessPhone && manager.phone && (
                      <p className="mt-2 text-sm text-gray-700">
                        Phone: {manager.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-10">
              {isPending ? (
                <p className="text-gray-500">Checking login...</p>
              ) : userRole === "customer" ? (
                <Link
                  href={`/booking?packageId=${id}`}
                  className="inline-block rounded-lg bg-orange-600 px-8 py-3 font-semibold text-white transition duration-300 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  Book This Package
                </Link>
              ) : (
                <Link
                  href={`/login?redirect=${encodeURIComponent(`/packages/${id}`)}`}
                  className="inline-block rounded-lg bg-orange-600 px-8 py-3 font-semibold text-white transition duration-300 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  Login to Book This Package
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
