import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/authentication/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
