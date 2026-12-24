"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Mail } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/lib/validation/auth-schema";
import { SuccessBanner } from "@/components/common/state-panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const liveBackend = isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setResetError(null);

    if (liveBackend) {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email.trim() }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setResetError(data.error || "Unable to dispatch password reset.");
        return;
      }
    }

    setSubmittedEmail(values.email.trim());
  };

  return (
    <div className="w-full max-w-[440px]">
      <div className="crm-card rounded-2xl p-7 sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        <div className="mt-5 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">
            Reset credentials
          </h1>
          <p className="text-xs leading-relaxed text-[#6B7280]">
            Enter your registered GEA-SK CRM email to receive a secure password setup link.
          </p>
        </div>

        {resetError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{resetError}</span>
          </div>
        )}

        {submittedEmail ? (
          <div className="mt-6 space-y-4">
            <SuccessBanner
              title={liveBackend ? "Reset email sent" : "Reset request queued (Preview)"}
              description={`If ${submittedEmail} is an active GEA-SK CRM account, a link to set your new password has been sent via Resend.`}
            />
            <Button
              variant="outline"
              onClick={() => setSubmittedEmail(null)}
              className="h-10 w-full rounded-lg border-[#E5E7EB]"
            >
              Send another request
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email" className="text-xs font-medium">
                Registered Work Email
              </Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="name@company.com"
                className="h-10 rounded-lg border-[#E5E7EB] bg-[#F9FAFB] text-sm focus-visible:bg-white"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-[#B42318]">{errors.email.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg bg-[#111827] text-sm font-medium text-white hover:bg-[#1F2937] cursor-pointer"
            >
              <Mail className="mr-1.5 size-4" />
              {isSubmitting ? "Sending..." : "Request Credential Reset"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
