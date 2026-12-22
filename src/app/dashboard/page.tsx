
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const role = (session.user as { role?: string }).role;

    if (role === "admin") {
      router.replace("/dashboard/admin");
    } else if (role === "manager") {
      router.replace("/dashboard/manager");
    } else {
      router.replace("/dashboard/customer");
    }
  }, [session, isPending, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50">
      <div
        role="status"
        aria-label="Loading dashboard"
        className="flex flex-col items-center gap-4"
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
        <p className="text-base font-medium text-gray-600">
          Loading dashboard...
        </p>
      </div>
    </div>
  );
}
