"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StudentLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/student/logout", { method: "POST" });
      router.refresh();
    } catch {
      // Refresh even if network hiccups
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
    >
      {isLoggingOut ? "Signing out..." : "Sign Out"}
    </button>
  );
}
