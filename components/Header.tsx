"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, User, LogOut } from "lucide-react";

export default function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  if (!session) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => router.push("/")}
          className="text-lg font-semibold text-gray-900 cursor-pointer tracking-tight"
        >
          FoodTracker
        </button>
        <div className="flex items-center gap-1">
          {pathname !== "/dashboard" && (
            <button
              onClick={() => router.push("/dashboard")}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200 cursor-pointer"
              title="Dashboard"
            >
              <LayoutDashboard size={20} />
            </button>
          )}
          {pathname !== "/profile" && (
            <button
              onClick={() => router.push("/profile")}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200 cursor-pointer"
              title="Profile"
            >
              <User size={20} />
            </button>
          )}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200 cursor-pointer"
            title="Sign out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
