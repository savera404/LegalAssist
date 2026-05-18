"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import LeftHero from "@/components/auth/LeftHero";
import { useAppSelector } from "@/lib/redux/hooks";

export default function SignPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/"); // Redirect to home page or dashboard
    }
  }, [isAuthenticated, router]);

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-[#121212] text-white">
      {/* Left image/illustration section */}
      <LeftHero />

      {/* Right content */}
      <div className="font-instrument lg:ml-[50%] flex items-center justify-center flex-1  p-6">
        <div className="w-full max-w-md bg-[#1f1f1f]/95 text-white p-8 rounded-2xl shadow-lg mx-4">
          <h2 className="text-center text-2xl font-semibold mb-2 text-primary">
            Join LegalAssist
          </h2>
          <p className="text-center text-gray-300 mb-6">
            Choose your account type to get started
          </p>

          <div className="flex flex-col gap-4">
            {/* Client Option */}
            <button
              onClick={() => router.push("/signup/client")}
              className="flex items-center gap-4 p-4 rounded-lg bg-[#2b2b2b] hover:bg-[#343434] transition"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-yellow-900/30 rounded-md text-yellow-300 text-xl">
                👤
              </div>
              <div>
                <h3 className="font-semibold text-white">I&apos;m a Client</h3>
                <p className="text-gray-300 text-sm">
                  Looking for legal consultation and advice
                </p>
              </div>
            </button>

            {/* Lawyer Option */}
            <button
              onClick={() => router.push("/signup/lawyer")}
              className="flex items-center gap-4 p-4 rounded-lg bg-[#2b2b2b] hover:bg-[#343434] transition"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-yellow-900/30 rounded-md text-yellow-300 text-xl">
                ⚖️
              </div>
              <div>
                <h3 className="font-semibold text-white">I&apos;m a Lawyer</h3>
                <p className="text-gray-300 text-sm">
                  Professional lawyer providing legal services
                </p>
              </div>
            </button>
          </div>

          <p className="text-center mt-6 text-gray-300">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/login")}
              className="text-primary hover:underline font-medium"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
