import type { Metadata } from "next";
import { SetPasswordForm } from "@/features/authentication/set-password-form";

export const metadata: Metadata = {
  title: "Set Password",
};

export default function SetPasswordPage() {
  return <SetPasswordForm />;
}
