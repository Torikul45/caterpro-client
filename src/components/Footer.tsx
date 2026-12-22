
import Link from "next/link";

export default function Footer() {
  const focusClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900";

  const socialClass =
    "flex h-10 w-10 items-center justify-center rounded-full transition duration-200 hover:-translate-y-1 hover:shadow-md";

  return (
    <footer className="mt-auto bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <h2 className="mb-4 text-2xl font-bold text-white">CaterPro</h2>
          <p className="max-w-sm text-sm leading-7">
            Making every event special with delicious food and professional
            catering services.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Quick Links</h3>
          <ul className="space-y-3 text-sm">
            <li>
              <Link
                href="/"
                className={`inline-block transition-colors duration-200 hover:text-orange-400 ${focusClass}`}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/packages"
                className={`inline-block transition-colors duration-200 hover:text-orange-400 ${focusClass}`}
              >
                Services
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className={`inline-block transition-colors duration-200 hover:text-orange-400 ${focusClass}`}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={`inline-block transition-colors duration-200 hover:text-orange-400 ${focusClass}`}
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Contact Us</h3>
          <p className="mb-2 text-sm">Email: info@caterpro.com</p>
          <p className="mb-4 text-sm">Phone: +880 1700-000000</p>

          <h3 className="mb-3 font-semibold text-white">Follow Us</h3>
          <div className="mb-4 flex gap-3">
            <span
              aria-label="Facebook"
              title="Facebook"
              className={`${socialClass} bg-white text-xl font-bold text-blue-600`}
            >
              f
            </span>

            <span
              aria-label="X (Twitter)"
              title="X (Twitter)"
              className={`${socialClass} bg-white text-xl font-bold text-gray-900`}
            >
              𝕏
            </span>

            <span
              aria-label="Instagram"
              title="Instagram"
              className={`${socialClass} bg-linear-to-tr from-yellow-400 via-pink-500 to-purple-600 text-2xl font-bold text-white`}
            >
              ◎
            </span>

            <span
              aria-label="LinkedIn"
              title="LinkedIn"
              className={`${socialClass} bg-white text-lg font-bold text-blue-700`}
            >
              in
            </span>
          </div>

          <h3 className="mb-3 font-semibold text-white">Newsletter</h3>
          <form className="flex gap-2">
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 text-sm text-gray-900 outline-none transition duration-200 focus:ring-2 focus:ring-orange-400"
            />
            <button
              type="button"
              className={`rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-orange-700 ${focusClass}`}
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-gray-700 px-6 py-5 text-center text-sm">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}
