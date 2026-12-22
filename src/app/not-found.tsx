
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-linear-to-br from-orange-50 via-white to-orange-100 px-6 py-16">
      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-orange-300/30 blur-3xl" />

      <div className="relative w-full max-w-2xl rounded-3xl border border-orange-100 bg-white/90 px-6 py-14 text-center shadow-xl shadow-orange-100/50 backdrop-blur-sm sm:px-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-100 text-4xl">
          🍽️
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-600">
          CaterPro
        </p>

        <h1 className="bg-linear-to-r from-orange-500 to-orange-700 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent sm:text-9xl">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">
          Oops! Page Not Found
        </h2>

        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-gray-500">
          The page you are looking for may have been moved,
          deleted, or does not exist.
        </p>

        <Link
          href="/"
          className="mt-9 inline-flex items-center justify-center rounded-xl bg-orange-600 px-8 py-3.5 font-semibold text-white shadow-lg shadow-orange-200 transition duration-300 hover:-translate-y-1 hover:bg-orange-700 hover:shadow-xl"
        >
          Back to Home
          <span className="ml-2 text-lg">→</span>
        </Link>

        <p className="mt-10 text-xs font-medium tracking-wide text-gray-400">
          © CaterPro — Making Every Event Delicious
        </p>
      </div>
    </section>
  );
}
