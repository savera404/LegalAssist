import { z } from "zod";

export const lawyerSignupSchema = z
  .object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
    city: z.string().min(2, "City is required"),
    email: z.string().email("Invalid email address"),
    cnicNumber: z.string()
    .regex(/^\d{13}$/, "CNIC must be exactly 13 digits"),
    licenseNumber: z.string().min(3, "License number is required"),
    experience: z.string().min(1, "Experience is required"),
    practiceArea: z.string().min(1, "Please select a practice area"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    cnicPicture: z.string().min(1, "CNIC picture is required"),
    licensePicture: z.string().min(1, "License picture is required"),
    terms: z
      .boolean()
      .refine((val) => val === true, {
        message: "You must agree to the terms and conditions",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type LawyerSignupData = z.infer<typeof lawyerSignupSchema>;
