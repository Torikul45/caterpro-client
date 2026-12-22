
"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    toast.success("Thank you for contacting CaterPro!");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  const fieldClassName =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition duration-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-orange-50 px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Get in Touch
          </p>

          <h1 className="mt-4 text-4xl font-bold text-gray-900 md:text-5xl">
            Contact <span className="text-orange-600">Us</span>
          </h1>

          <p className="mt-5 leading-8 text-gray-600">
            Have questions about our catering packages or booking process? Send
            us a message. We would love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Information and Form */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2">
          {/* Contact Information */}
          <div>
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              Contact Information
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Let&apos;s Talk About Your Event
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Our team is here to help you explore catering options and
              understand how CaterPro works.
            </p>

            <div className="mt-10 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-2xl">
                  📧
                </div>
                <div className="pt-1">
                  <h3 className="font-bold text-gray-900">Email</h3>
                  <p className="mt-1 text-gray-600">info@caterpro.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-2xl">
                  📞
                </div>
                <div className="pt-1">
                  <h3 className="font-bold text-gray-900">Phone</h3>
                  <p className="mt-1 text-gray-600">+880 1700-000000</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-2xl">
                  📍
                </div>
                <div className="pt-1">
                  <h3 className="font-bold text-gray-900">Location</h3>
                  <p className="mt-1 text-gray-600">Bangladesh</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm transition duration-200 hover:shadow-md md:p-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Your Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  className={fieldClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className={fieldClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Enter subject"
                  required
                  className={fieldClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message"
                  required
                  className={fieldClassName}
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition duration-200 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
