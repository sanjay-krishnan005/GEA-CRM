import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Work email is required")
    .email("Enter a valid corporate email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
  roleHint: z
    .enum([
      "master_admin",
      "operation",
      "university",
      "read_master",
      "vendor",
      "c_verification",
    ])
    .optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Work email is required")
    .email("Enter a valid corporate email address"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
