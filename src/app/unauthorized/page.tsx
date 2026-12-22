
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-orange-50 px-6 text-center">
      <h1 className="text-7xl font-bold text-orange-600">403</h1>

      <h2 className="mt-6 text-3xl font-bold text-gray-900">
        Access Denied
      </h2>

      <p className="mt-4 max-w-md text-gray-600">
        You do not have permission to access this page.
      </p>

      <Link
        href="/"
        className="mt-8 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
      >
        Back to Home
      </Link>
    </section>
  );
}
