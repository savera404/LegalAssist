"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import LeftHero from "@/components/auth/LeftHero";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { ClientSignupFormData } from "@/types/client";
import { signupClient } from "@/lib/redux/slices/authSlice";

// ---------------------------
// 🔹 Validation Schema (Zod)
// ---------------------------
const clientSignupSchema = z
  .object({
    firstName: z.string().min(2, "First name is required"),
    lastName: z.string().min(2, "Last name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z
    .string()
    .regex(/^\d{11}$/, "Phone number must be exactly 11 digits"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
    terms: z
      .boolean()
      .refine((val) => val === true, {
        message: "You must agree to the terms and privacy policy",
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match",
    });

// Using ClientSignupFormData interface from @/types/client


export default function ClientSignupPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { error: authError, loading, isAuthenticated } = useAppSelector((state) => state.auth);

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/"); // Redirect to home page or dashboard
    }
  }, [isAuthenticated, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ClientSignupFormData>({
    resolver: zodResolver(clientSignupSchema),
  });

  const onSubmit = async (data: ClientSignupFormData) => {
    try {
      const result = await dispatch(signupClient(data));
      if (signupClient.fulfilled.match(result)) {
        router.push("/");
      } else if (signupClient.rejected.match(result)) {
        setError("root", {
          type: "manual",
          message: result.payload as string || "Signup failed",
        });
      }
    } catch (err) {
      setError("root", {
        type: "manual",
        message: "An unexpected error occurred",
      });
  }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-[#121212] text-white">
      <LeftHero />

      <div className="font-instrument lg:ml-[50%] flex-1 flex items-center justify-center bg-bgBlack p-6 lg:mt-4 overflow-y-auto">
        <div className="w-full max-w-md bg-[#1f1f1f]/95 text-white p-8 rounded-2xl shadow-lg mx-4">
          {/* Header */}
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-primary mb-3 text-sm flex items-center gap-1"
          >
            ← Back
          </button>

          <h2 className="text-xl font-semibold mb-2 text-primary">
            Create Client Account
          </h2>
          <p className="text-gray-300 mb-6">
            Join our platform to connect with experienced lawyers
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Global Error Display */}
            {(authError || errors.root) && (
              <div className="mb-4 p-3 rounded-md bg-red-900/20 border border-red-500/20">
                <p className="text-red-400 text-sm">
                  {errors.root?.message || authError}
                </p>
              </div>
            )}
            {/* Name Fields */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  First Name
                </label>
                <input
                  {...register("firstName")}
                  type="text"
                  placeholder="Ali"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
                />
                {errors.firstName && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.firstName.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Last Name
                </label>
                <input
                  {...register("lastName")}
                  type="text"
                  placeholder="Khan"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
                />
                {errors.lastName && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm mb-1 text-gray-300">
                Email Address
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="ali.khan@example.com"
                className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="mb-4">
              <label className="block text-sm mb-1 text-gray-300">
                Phone Number
              </label>
              <input
                {...register("phone")}
                type="tel"
                placeholder="03365678756"
                className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
              />
              {errors.phone && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-sm mb-1 text-gray-300">Password</label>
              <input
                {...register("password")}
                type="password"
                placeholder="Create a strong password"
                className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
              />
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="mb-4">
              <label className="block text-sm mb-1 text-gray-300">
                Confirm Password
              </label>
              <input
                {...register("confirmPassword")}
                type="password"
                placeholder="Confirm your password"
                className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] focus:ring-2 focus:ring-yellow-400 outline-none"
              />
              {errors.confirmPassword && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 bg-[#2b2b2b]/50 p-3 rounded-lg">
              <label className="flex items-start sm:items-center gap-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  {...register("terms")}
                  className="accent-yellow-400 mt-[3px]"
                />
                <span>
                  I agree to the{" "}
                  <a href="#" className="text-primary hover:underline">
                    Terms and Conditions
                  </a>{" "}
                  and{" "}
                  <a href="#" className="text-primary hover:underline">
                    Privacy Policy
                  </a>
                </span>
              </label>
              {errors.terms && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.terms.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-yellow-500 text-white py-3 rounded-md font-semibold transition disabled:opacity-60"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Footer */}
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
