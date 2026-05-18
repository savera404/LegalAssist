import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .nonempty({ message: "Email is required" })
    .email("Please enter a valid email"),
  password: z.string().nonempty({ message: "Password is required" }),
});

export type LoginFormData = z.infer<typeof loginSchema>;