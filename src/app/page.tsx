
"use client";

import Link from "next/link";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import { motion } from "motion/react";

const sectionAnimation = {
  initial: { opacity: 0, y: 35 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.6 },
};

const cardAnimation = {
  initial: { opacity: 0, y: 25 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5 },
};

const cardHover = {
  y: -6,
  transition: { duration: 0.2 },
};

const heroButtonClass =
  "inline-flex w-full items-center justify-center rounded-lg px-6 py-3 text-center font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 sm:w-auto";

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-orange-50">
        <motion.div
          className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-28"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div>
            <p className="mb-4 font-semibold uppercase tracking-widest text-orange-600">
              Welcome to CaterPro
            </p>

            <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
              Make Every Event
              <span className="text-orange-600"> Delicious</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
              Discover catering packages for your special occasions. Let
              CaterPro make your events memorable with delicious food and
              professional catering services.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                href="/packages"
                className={`${heroButtonClass} bg-orange-600 text-white hover:bg-orange-700`}
              >
                Explore Catering Services
              </Link>

              <Link
                href="/contact"
                className={`${heroButtonClass} border border-orange-600 text-orange-600 hover:bg-orange-100`}
              >
                Contact Us
              </Link>

              <Link
                href="/register"
                className={`${heroButtonClass} border border-orange-600 text-orange-600 hover:bg-orange-100`}
              >
                Become a Catering Partner
              </Link>
            </div>
          </div>

          <motion.div
            className="flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div
              className="aspect-square w-full max-w-lg rounded-3xl bg-orange-100 bg-cover bg-center shadow-lg"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80')",
              }}
              role="img"
              aria-label="Catering buffet and prepared food"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Featured Packages Section */}
      <FeaturedPackages />

      {/* How It Works Section */}
      <motion.section className="bg-white px-6 py-20" {...sectionAnimation}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              How It Works
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Planning your event catering is simple with CaterPro. Follow these
              four easy steps.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: "🔍",
                title: "01. Explore Catering Packages",
                description:
                  "Browse our catering packages and find the perfect option for your special event.",
              },
              {
                icon: "📅",
                title: "02. Submit Your Event Requirements",
                description:
                  "Select your preferred package, provide your event details and submit your booking request.",
              },
              {
                icon: "📝",
                title: "03. Confirm Quotation",
                description:
                  "The catering manager reviews your request and confirms your booking.",
              },
              {
                icon: "🎉",
                title: "04. Enjoy Your Event",
                description:
                  "Let our catering team prepare delicious food while you enjoy your special occasion.",
              },
            ].map((step) => (
              <motion.div
                key={step.title}
                className="rounded-2xl border border-gray-200 p-8 text-center transition-shadow duration-200 hover:shadow-lg"
                {...cardAnimation}
                whileHover={cardHover}
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl">
                  {step.icon}
                </div>

                <h3 className="mt-6 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Popular Categories Section */}
      <motion.section className="bg-orange-50 px-6 py-20" {...sectionAnimation}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              Explore Events
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Popular Categories
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Find catering options for every special occasion.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                icon: "💍",
                title: "Wedding",
                description:
                  "Make your wedding celebration memorable with delicious food.",
              },
              {
                icon: "🎂",
                title: "Birthday",
                description:
                  "Celebrate birthdays with food everyone will enjoy.",
              },
              {
                icon: "🏢",
                title: "Corporate",
                description:
                  "Professional catering for meetings and business events.",
              },
              {
                icon: "🌳",
                title: "Outdoor",
                description:
                  "Enjoy delicious catering for outdoor events and gatherings.",
              },
              {
                icon: "👨‍👩‍👧‍👦",
                title: "Family",
                description:
                  "Make family gatherings special with delicious food.",
              },
            ].map((category) => (
              <motion.div
                key={category.title}
                className="flex h-full flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm transition-shadow duration-200 hover:shadow-lg"
                {...cardAnimation}
                whileHover={cardHover}
              >
                <div className="text-5xl">{category.icon}</div>

                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  {category.title}
                </h3>

                <p className="mt-3 leading-6 text-gray-600">
                  {category.description}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/packages"
              className="inline-flex items-center justify-center rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              Explore All Packages
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Why Choose CaterPro Section */}
      <motion.section className="bg-white px-6 py-20" {...sectionAnimation}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              Why Choose Us
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Why Choose CaterPro?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
              We make catering easier with trusted partners, flexible packages,
              transparent pricing and convenient booking management.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: "🛡️",
                title: "Verified Catering Partners",
                description:
                  "Connect with authorized catering businesses and explore their services with confidence.",
              },
              {
                icon: "🍽️",
                title: "Flexible Catering Packages",
                description:
                  "Explore different catering packages suitable for your event and guest requirements.",
              },
              {
                icon: "💰",
                title: "Transparent Pricing",
                description:
                  "View fixed package prices per person before submitting your booking request.",
              },
              {
                icon: "📋",
                title: "Easy Booking Management",
                description:
                  "Submit booking requests and track your event progress from your dashboard.",
              },
              {
                icon: "🔒",
                title: "Secure Online Payments",
                description:
                  "Complete your payment securely after your catering service has been completed.",
              },
            ].map((feature) => (
              <motion.div
                key={feature.title}
                className="rounded-2xl border border-gray-200 p-8 transition-shadow duration-200 hover:shadow-lg"
                {...cardAnimation}
                whileHover={cardHover}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-3xl">
                  {feature.icon}
                </div>

                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
