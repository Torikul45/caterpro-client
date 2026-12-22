"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minimumGuests: number;
}

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedPackages = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/packages/featured`
        );

        if (!response.ok) {
          throw new Error("Failed to load featured packages");
        }

        const result = await response.json();
        setPackages(result.data || []);
      } catch {
        setError("Unable to load featured packages. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedPackages();
  }, []);

  return (
    <section className="bg-white px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Our Services
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            Featured Catering Packages
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Explore our popular catering packages for your special events.
          </p>
        </div>

        {loading && (
          <div
            className="flex flex-col items-center justify-center gap-3 py-10"
            role="status"
            aria-label="Loading featured packages"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
            <p className="text-center text-gray-600">
              Loading featured packages...
            </p>
          </div>
        )}

        {!loading && error && (
          <p className="py-10 text-center text-red-600">{error}</p>
        )}

        {!loading && !error && packages.length === 0 && (
          <p className="py-10 text-center text-gray-600">
            No featured packages available right now.
          </p>
        )}

        {!loading && !error && packages.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((item, index) => (
              <div
                key={item._id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={600}
                    height={400}
                    unoptimized
                    loading={index === 0 ? "eager" : "lazy"}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-orange-100 text-5xl">
                    🍽️
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-sm font-semibold text-orange-600">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-gray-900">
                    {item.name}
                  </h3>

                  <p className="mt-3 min-h-18 line-clamp-3 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-gray-700">
                    <p>
                      Price:{" "}
                      <span className="font-semibold">
                        ৳{item.pricePerPerson} / person
                      </span>
                    </p>

                    <p>
                      Minimum Guests:{" "}
                      <span className="font-semibold">
                        {item.minimumGuests}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={`/packages/${item._id}`}
                    className="mt-auto ml-auto inline-flex w-fit rounded-lg bg-orange-600 px-5 py-2.5 font-semibold text-white transition duration-300 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/packages"
            className="inline-block rounded-lg border border-orange-600 px-6 py-3 font-semibold text-orange-600 transition duration-300 hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            Explore All Packages
          </Link>
        </div>
      </div>
    </section>
  );
}
