import { z } from "zod";

export const loginSchema = z.object({
  role: z
    .string()
    .nonempty({ message: "Please select a role" })
    .refine((val) => val === "client" || val === "lawyer", {
      message: "Invalid role selected",
    }),
  email: z
    .string()
    .nonempty({ message: "Email is required" })
    .email("Please enter a valid email"),
  password: z.string().nonempty({ message: "Password is required" }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
