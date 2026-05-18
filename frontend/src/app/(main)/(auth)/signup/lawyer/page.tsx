"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  lawyerSignupSchema,
  LawyerSignupFormData,
} from "@/lib/lawyerValidation";
import { LawyerSignupFormDataWithFiles } from "@/types/lawyer";
import Link from "next/link";
import LeftHero from "@/components/auth/LeftHero";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { useRouter } from "next/navigation";
import { signupLawyer } from "@/lib/redux/slices/authSlice";

export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading, error } = useAppSelector(
    (state) => state.auth,
  );

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/"); // Redirect to home page or dashboard
    }
  }, [isAuthenticated, router]);

  const [cnicFile, setCnicFile] = useState<File | null>(null);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LawyerSignupFormData>({
    resolver: zodResolver(lawyerSignupSchema),
  });

  const onSubmit = async (data: LawyerSignupFormData) => {
    try {
      // Validate that files are uploaded
      if (!cnicFile || !licenseFile) {
        alert("Please upload both CNIC and License pictures");
        return;
      }

      // Create the signup data with File objects using the extended type
      const signupData: LawyerSignupFormDataWithFiles = {
        ...data,
        cnicPicture: cnicFile,
        licensePicture: licenseFile,
      };

      console.log("Form data before submission:", data);
      console.log("Complete signup data:", signupData);
      console.log("Files - CNIC:", cnicFile, "License:", licenseFile);

      // Dispatch the signup action
      const result = await dispatch(signupLawyer(signupData));

      if (signupLawyer.fulfilled.match(result)) {
        // Success - redirect to login or show success message
        alert("Account created successfully! Please wait for verification.");
        router.push("/login");
      } else {
        // Error is handled by Redux state
        console.error("Signup failed:", result.payload);
      }
    } catch (error) {
      console.error("Signup error:", error);
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "cnic" | "license",
  ) => {
    const file = e.target.files?.[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      if (type === "cnic") {
        setCnicFile(file);
        setValue("cnicPicture", file.name); // Update form value for validation
      } else {
        setLicenseFile(file);
        setValue("licensePicture", file.name); // Update form value for validation
      }
    } else if (file && file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#121212]">
      {/* ✅ Fixed Left Hero */}

      <LeftHero />

      {/* ✅ Scrollable Right Form Area */}
      <div className="flex-1 lg:ml-[50%] flex items-start justify-center overflow-y-auto">
        <div className="font-instrument w-full max-w-md bg-[#1f1f1f]/95 text-white p-8 rounded-2xl shadow-lg mx-4 my-10">
          {/* Header */}
          <Link
            href="/signup"
            className="text-gray-400 hover:text-primary mb-3 text-sm flex items-center gap-1"
          >
            ← Back
          </Link>

          <h2 className="text-xl font-semibold mb-2 text-primary">
            Create Lawyer Account
          </h2>
          <p className="text-gray-300 mb-6">
            Join our network of professional legal service providers
          </p>

          {/* Error Display */}
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-2 rounded-md mb-4">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name Fields */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  First Name
                </label>
                <input
                  {...register("firstName")}
                  type="text"
                  placeholder="Muhammad"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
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
                  placeholder="Ali"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.lastName && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            {/* Phone & City */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Phone Number
                </label>
                <input
                  {...register("phoneNumber")}
                  type="tel"
                  placeholder="03345456768"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.phoneNumber && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">City</label>
                <input
                  {...register("city")}
                  type="text"
                  placeholder="Karachi"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.city && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.city.message}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm mb-1 text-gray-300">
                Email Address
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="ali@gmail.com"
                className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* CNIC & License */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  CNIC Number
                </label>
                <input
                  {...register("cnicNumber")}
                  type="text"
                  placeholder="4240187675645"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.cnicNumber && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.cnicNumber.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  License Number
                </label>
                <input
                  {...register("licenseNumber")}
                  type="text"
                  placeholder="BAR123456"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.licenseNumber && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.licenseNumber.message}
                  </p>
                )}
              </div>
            </div>

            {/* Experience & Practice Area */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Experience (Years)
                </label>
                <input
                  {...register("experience")}
                  type="number"
                  placeholder="5"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.experience && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.experience.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Area of Practice
                </label>
                <select
                  {...register("practiceArea")}
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="">Select your primary area</option>
                  <option value="criminal">Criminal Law</option>
                  <option value="corporate">Corporate Law</option>
                  <option value="family">Family Law</option>
                  <option value="civil">Civil Law</option>
                  <option value="tax">Tax Law</option>
                  <option value="property">Property Law</option>
                </select>
                {errors.practiceArea && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.practiceArea.message}
                  </p>
                )}
              </div>
            </div>

            {/* Password Fields */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Password
                </label>
                <input
                  {...register("password")}
                  type="password"
                  placeholder="Create a strong password"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.password && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-1 text-gray-300">
                  Confirm Password
                </label>
                <input
                  {...register("confirmPassword")}
                  type="password"
                  placeholder="Confirm your password"
                  className="w-full p-3 rounded-md bg-[#2b2b2b] border border-[#3a3a3a] text-white focus:ring-2 focus:ring-primary outline-none"
                />
                {errors.confirmPassword && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {/* Document Uploads */}
            <div className="mt-6">
              <h3 className="text-primary font-semibold mb-4">
                Document Uploads
              </h3>
              <div className="flex flex-col sm:flex-row gap-4">
                {/* CNIC Upload */}
                <div className="flex-1">
                  <label className="block text-sm mb-1 text-gray-300">
                    CNIC Picture
                  </label>
                  <div className="border-2 border-dashed border-[#3a3a3a] rounded-md p-8 text-center hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={(e) => handleFileUpload(e, "cnic")}
                      className="hidden"
                      id="cnic-upload"
                    />
                    <label htmlFor="cnic-upload" className="cursor-pointer">
                      <div className="text-4xl mb-2">⬆️</div>
                      <p className="text-sm text-gray-400">
                        {cnicFile ? cnicFile.name : "Upload CNIC"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG up to 5MB
                      </p>
                    </label>
                  </div>
                </div>

                {/* License Upload */}
                <div className="flex-1">
                  <label className="block text-sm mb-1 text-gray-300">
                    License Picture
                  </label>
                  <div className="border-2 border-dashed border-[#3a3a3a] rounded-md p-8 text-center hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={(e) => handleFileUpload(e, "license")}
                      className="hidden"
                      id="license-upload"
                    />
                    <label htmlFor="license-upload" className="cursor-pointer">
                      <div className="text-4xl mb-2">⬆️</div>
                      <p className="text-sm text-gray-400">
                        {licenseFile ? licenseFile.name : "Upload License"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG up to 5MB
                      </p>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-3 mt-6">
              <input
                {...register("terms")}
                type="checkbox"
                id="terms"
                className="mt-1 w-4 h-4 accent-primary"
              />
              <label htmlFor="terms" className="text-sm text-gray-300">
                I agree to the{" "}
                <Link href="/terms" className="text-primary hover:underline">
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                , and I certify that all professional information provided is
                accurate and verifiable.
              </label>
            </div>
            {errors.terms && (
              <p className="text-red-400 text-sm">{errors.terms.message}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !cnicFile || !licenseFile}
              className="font-hedwig w-full bg-primary hover:bg-yellow-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-md transition-colors mt-6"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            {/* Sign In Link */}
            <p className="text-center text-gray-400 mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Sign in here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
