
import Link from "next/link";

export default function AboutPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-orange-50 px-6 py-20 text-center md:py-28">
        <div className="mx-auto max-w-4xl">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            About CaterPro
          </p>

          <h1 className="mt-4 text-4xl font-bold text-gray-900 md:text-6xl">
            Making Every Event
            <span className="text-orange-600"> Special</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            CaterPro connects customers with professional catering
            services to make event planning easier and more convenient.
            From family celebrations to corporate events, we help you
            discover catering packages for every occasion.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div className="flex min-h-80 items-center justify-center rounded-3xl bg-orange-100">
            <span className="text-9xl">🍽️</span>
          </div>

          <div>
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              Our Story
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Bringing Great Food and Events Together
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              Planning food for an event can be challenging.
              Finding the right catering service, comparing packages
              and managing bookings takes time.
            </p>

            <p className="mt-4 leading-8 text-gray-600">
              CaterPro aims to simplify this process through one
              convenient platform where customers can explore
              catering packages and manage their event bookings.
            </p>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="bg-orange-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="h-full rounded-2xl bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="text-4xl">🎯</div>
              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                Our Mission
              </h2>
              <p className="mt-4 leading-8 text-gray-600">
                To make catering services easier to discover,
                compare and book while helping customers organize
                memorable events.
              </p>
            </div>

            <div className="h-full rounded-2xl bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="text-4xl">🌟</div>
              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                Our Vision
              </h2>
              <p className="mt-4 leading-8 text-gray-600">
                To create a convenient platform that connects
                customers and catering professionals through
                reliable service and simple event management.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why CaterPro */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Why CaterPro
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            A Simpler Way to Plan Catering
          </h2>

          <div className="mt-10 grid gap-6 text-left sm:grid-cols-2">
            <div className="h-full rounded-xl border border-gray-200 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md">
              <h3 className="font-bold text-gray-900">
                Easy Package Discovery
              </h3>
              <p className="mt-2 text-gray-600">
                Explore catering packages for different events.
              </p>
            </div>

            <div className="h-full rounded-xl border border-gray-200 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md">
              <h3 className="font-bold text-gray-900">
                Convenient Booking
              </h3>
              <p className="mt-2 text-gray-600">
                Submit and manage your catering booking requests.
              </p>
            </div>

            <div className="h-full rounded-xl border border-gray-200 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md">
              <h3 className="font-bold text-gray-900">
                Clear Package Pricing
              </h3>
              <p className="mt-2 text-gray-600">
                Review package prices and minimum guest requirements.
              </p>
            </div>

            <div className="h-full rounded-xl border border-gray-200 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md">
              <h3 className="font-bold text-gray-900">
                Booking Management
              </h3>
              <p className="mt-2 text-gray-600">
                Keep track of your event booking progress.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-orange-600 px-6 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Ready to Plan Your Next Event?
          </h2>

          <p className="mt-4 leading-7 text-orange-50">
            Explore our catering packages and find the right option
            for your special occasion.
          </p>

          <Link
            href="/packages"
            className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-orange-600 transition duration-200 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-orange-600"
          >
            Explore Packages
          </Link>
        </div>
      </section>
    </div>
  );
}
