
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CaterProAssistant from "@/components/CaterProAssistant";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CaterPro | Catering Service Management",
  description:
    "Discover catering packages and manage your events with CaterPro.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <Toaster position="top-right" richColors />

        <div className="sticky top-0 z-50 shrink-0">
          <Navbar />
        </div>

        <main className="flex-1">{children}</main>

        <CaterProAssistant />

        <Footer />
      </body>
    </html>
  );
}
