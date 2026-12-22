
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { toast } from "sonner";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  const dashboardLink =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "manager"
        ? "/dashboard/manager"
        : "/dashboard/customer";

  const handleLogout = async () => {
    try {
      await signOut();

      toast.success("Logout successful!");

      setProfileOpen(false);
      setMenuOpen(false);

      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/packages", label: "Catering Services" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const focusClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2";

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className={`flex shrink-0 items-center rounded-sm ${focusClass}`}
        >
          <Image
            src="/caterpro-logo.svg"
            alt="CaterPro Logo"
            width={160}
            height={48}
            priority
            className="h-auto w-40"
          />
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 transition-colors duration-200 ${focusClass} ${
                isActive(link.href)
                  ? "bg-orange-100 font-semibold text-orange-600"
                  : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!isPending &&
            (user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                  className={`flex items-center gap-2 rounded-lg border border-gray-200 p-2 transition-colors duration-200 hover:bg-orange-50 ${focusClass}`}
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={`${user.name || "User"} profile`}
                      width={36}
                      height={36}
                      unoptimized
                      referrerPolicy="no-referrer"
                      loading="eager"
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  )}

                  <span className="max-w-28 truncate text-gray-700">
                    {user.name}
                  </span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                    <Link
                      href={dashboardLink}
                      onClick={() => setProfileOpen(false)}
                      className={`block rounded-lg px-4 py-2 text-gray-700 transition-colors duration-200 hover:bg-orange-50 ${focusClass}`}
                    >
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`w-full rounded-lg px-4 py-2 text-left text-red-600 transition-colors duration-200 hover:bg-red-50 ${focusClass}`}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rounded-lg border border-orange-600 px-4 py-2 text-orange-600 transition-colors duration-200 hover:bg-orange-50 ${focusClass}`}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className={`rounded-lg bg-orange-600 px-4 py-2 text-white transition-colors duration-200 hover:bg-orange-700 ${focusClass}`}
                >
                  Register
                </Link>
              </>
            ))}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className={`rounded-lg p-2 text-2xl text-gray-700 transition-colors duration-200 hover:bg-orange-50 md:hidden ${focusClass}`}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-4 py-2 transition-colors duration-200 ${focusClass} ${
                  isActive(link.href)
                    ? "bg-orange-100 font-semibold text-orange-600"
                    : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {!isPending &&
              (user ? (
                <>
                  <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={`${user.name || "User"} profile`}
                        width={40}
                        height={40}
                        unoptimized
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <span className="text-sm text-gray-700">
                      {user.name || user.email}
                    </span>
                  </div>

                  <Link
                    href={dashboardLink}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-lg px-4 py-2 text-gray-700 transition-colors duration-200 hover:bg-orange-50 hover:text-orange-600 ${focusClass}`}
                  >
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`rounded-lg px-4 py-2 text-left text-red-600 transition-colors duration-200 hover:bg-red-50 ${focusClass}`}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-3 border-t border-gray-100 pt-4">
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-lg border border-orange-600 px-4 py-2 text-orange-600 transition-colors duration-200 hover:bg-orange-50 ${focusClass}`}
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-lg bg-orange-600 px-4 py-2 text-white transition-colors duration-200 hover:bg-orange-700 ${focusClass}`}
                  >
                    Register
                  </Link>
                </div>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}
