"use client";

import React, { JSX, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginFormData } from "@/lib/loginValidationAdmin";
import { useRouter } from "next/navigation";
import LeftHero from "@/components/auth/LeftHero";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { loginAdmin } from "@/lib/redux/slices/authSlice";




export default function LoginPage(): JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated, user } = useAppSelector((state) => state.auth);

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        router.push("/admin/categories");
      }
    }
  }, [isAuthenticated, user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await dispatch(loginAdmin(data));
      if (loginAdmin.fulfilled.match(result)) {
        // Successful login - redirect to appropriate page
        router.push("/admin/categories"); // or wherever you want to redirect after login
      } else if (loginAdmin.rejected.match(result)) {
        // Handle login error
        setError("root", {
          type: "manual",
          message: result.payload as string || "Login failed"
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("root", {
        type: "manual",
        message: "An unexpected error occurred"
      });
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col md:flex-row text-white bg-[#121212] ">
      {/* Left Side */}
      <LeftHero />

      {/* Right Side */}
      <div className="font-instrument flex flex-col justify-center items-center w-full md:w-1/2 p-6 sm:p-10 lg:mt-4 overflow-y-auto lg:ml-[50%]">
        <div className="w-full max-w-md bg-[#1e1e1e] border border-[#2c2c2c] rounded-2xl shadow-xl p-8 sm:p-10">
          <h2 className="text-3xl font-bold text-primary text-center mb-2">
            Welcome Back
          </h2>
          <p className="text-center text-gray-400 mb-6">
            Sign in to continue to your account
          </p>

          {/* Error Display */}
          {(error || errors.root) && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm text-center">
                {errors.root?.message || error}
              </p>
            </div>
          )}

    

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
          >
            <div>
              <label className="block text-sm text-gray-300 mb-2 font-medium">
                Email Address
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl bg-[#2a2a2a] border border-[#3a3a3a] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2 font-medium">
                Password
              </label>
              <input
                {...register("password")}
                type="password"
                placeholder="Enter your password"
                className="w-full px-4 py-3 rounded-xl bg-[#2a2a2a] border border-[#3a3a3a] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
              />
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting }
              className="font-hedwig w-full bg-primary hover:bg-yellow-500 text-white py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-60"
            >
              {(isSubmitting ) ? "Signing in..." : "Sign In"}
            </button>
          </form>

        </div>
      </div>
    </main>
  );
}
