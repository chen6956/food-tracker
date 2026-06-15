"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect } from "react";
import Header from "@/components/Header";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="max-w-lg mx-auto px-4 pt-20 pb-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Profile</h1>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <label className="text-xs text-gray-500 uppercase tracking-wide">
              Name
            </label>
            <p className="text-sm font-medium text-gray-900 mt-1">
              {session.user?.name}
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <label className="text-xs text-gray-500 uppercase tracking-wide">
              Email
            </label>
            <p className="text-sm font-medium text-gray-900 mt-1">
              {session.user?.email}
            </p>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
