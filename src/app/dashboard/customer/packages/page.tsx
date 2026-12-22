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

export default function PackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          search,
          category,
          minPrice,
          maxPrice,
          sort,
          page: String(page),
          limit: "6",
        });

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/packages?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to load packages.");
        }

        const result = await response.json();

        setPackages(result.data || []);
        setTotalCount(result.total || 0);
        setTotalPages(
          Math.max(1, Math.ceil((result.total || 0) / 6))
        );
      } catch {
        setError("Unable to load packages. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, [search, category, minPrice, maxPrice, sort, page]);

  const handleFilterChange = (callback: () => void) => {
    callback();
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    setPage(1);
  };

  const filterClassName =
    "rounded-lg border border-gray-300 px-4 py-3 outline-none transition duration-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <section className="min-h-screen bg-orange-50 px-6 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Our Catering Services
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            All Catering Packages
          </h1>

          <p className="mt-4 text-gray-600">
            Find the perfect catering package for your special event.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-semibold text-gray-700">
            Total Packages: {totalCount}
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-orange-600 px-5 py-2.5 font-semibold text-orange-600 transition duration-300 hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            Clear Filters
          </button>
        </div>

        <div className="mb-10 grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2 lg:grid-cols-3">
          <input
            id="package-search"
            name="search"
            type="text"
            value={search}
            onChange={(e) =>
              handleFilterChange(() => setSearch(e.target.value))
            }
            placeholder="Search packages..."
            className={filterClassName}
          />

          <input
            id="package-category"
            name="category"
            type="text"
            value={category}
            onChange={(e) =>
              handleFilterChange(() => setCategory(e.target.value))
            }
            placeholder="Filter by category"
            className={filterClassName}
          />

          <select
            id="package-sort"
            name="sort"
            value={sort}
            onChange={(e) =>
              handleFilterChange(() => setSort(e.target.value))
            }
            className={filterClassName}
          >
            <option value="">Default Sort</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>

          <input
            id="minimum-price"
            name="minPrice"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) =>
              handleFilterChange(() => setMinPrice(e.target.value))
            }
            placeholder="Minimum price"
            className={filterClassName}
          />

          <input
            id="maximum-price"
            name="maxPrice"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) =>
              handleFilterChange(() => setMaxPrice(e.target.value))
            }
            placeholder="Maximum price"
            className={filterClassName}
          />
        </div>

        {loading && (
          <div
            className="flex flex-col items-center justify-center gap-3 py-12"
            role="status"
            aria-label="Loading packages"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
            <p className="text-center text-gray-600">
              Loading packages...
            </p>
          </div>
        )}

        {!loading && error && (
          <p className="py-12 text-center text-red-600">{error}</p>
        )}

        {!loading && !error && packages.length === 0 && (
          <p className="py-12 text-center text-gray-600">
            No catering packages found.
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

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {item.name}
                  </h2>

                  <p className="mt-3 min-h-18 line-clamp-3 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-gray-700">
                    <p>
                      Price: <strong>৳{item.pricePerPerson} / person</strong>
                    </p>

                    <p>
                      Minimum Guests: <strong>{item.minimumGuests}</strong>
                    </p>
                  </div>

                  <Link
                    href={`/packages/${item._id}`}
                    className="mt-auto self-end inline-flex w-fit rounded-lg bg-orange-600 px-5 py-2.5 font-semibold text-white transition duration-300 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 1}
              className="rounded-lg border border-orange-600 px-5 py-2 text-orange-600 transition duration-200 hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Previous
            </button>

            <span className="font-semibold text-gray-700">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={page === totalPages}
              className="rounded-lg border border-orange-600 px-5 py-2 text-orange-600 transition duration-200 hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
