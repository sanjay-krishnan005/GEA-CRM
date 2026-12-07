"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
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

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmittedEmail(values.email);
  };

  return (
    <div className="w-full max-w-[440px]">
      <div className="crm-card rounded-3xl p-7 sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#171717]"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        <div className="mt-5 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
            Reset credentials
          </h1>
          <p className="text-xs leading-relaxed text-[#777777]">
            Enter your registered GEA-SK CRM email. In Phase 2, Resend will
            dispatch a secure time-limited reset link.
          </p>
        </div>

        {submittedEmail ? (
          <div className="mt-6 space-y-4">
            <SuccessBanner
              title="Reset request queued (Preview)"
              description={`If ${submittedEmail} is provisioned by your Master Admin or Vendor, reset instructions will arrive via Google Workspace / Resend in Phase 2.`}
            />
            <Button
              variant="outline"
              onClick={() => setSubmittedEmail(null)}
              className="h-10 w-full rounded-xl border-[#E8E8E6]"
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
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-sm focus-visible:bg-white"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-[#B42318]">{errors.email.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-xl bg-[#171717] text-sm font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              <Mail className="mr-1.5 size-4" />
              Request Credential Reset
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
