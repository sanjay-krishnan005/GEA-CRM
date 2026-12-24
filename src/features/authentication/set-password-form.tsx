"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
} from "lucide-react";
import { ROLE_METADATA } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  setPasswordSchema,
  type SetPasswordFormValues,
} from "@/lib/validation/auth-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRole } from "@/types/crm";

export function SetPasswordForm() {
  const router = useRouter();
  const { refreshAuth } = useRoleContext();
  const [verifying, setVerifying] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [flowMode, setFlowMode] = useState<"invite" | "recovery">("invite");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
  });

  useEffect(() => {
    let cancelled = false;

    async function establishSessionFromLink() {
      if (!isSupabaseConfigured()) {
        if (!cancelled) {
          setSessionReady(true);
          setVerifying(false);
        }
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        if (!cancelled) {
          setLinkError("Authentication client is unavailable.");
          setVerifying(false);
        }
        return;
      }

      try {
        const searchParams = new URLSearchParams(window.location.search);
        const tokenHash = searchParams.get("token_hash");
        const code = searchParams.get("code");
        const queryType = searchParams.get("type");

        const hashString = window.location.hash.startsWith("#")
          ? window.location.hash.slice(1)
          : window.location.hash;
        const hashParams = new URLSearchParams(hashString);
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const hashType = hashParams.get("type");
        const errorDesc =
          hashParams.get("error_description") ||
          searchParams.get("error_description");

        if (queryType === "recovery" || hashType === "recovery") {
          if (!cancelled) setFlowMode("recovery");
        }

        if (errorDesc) {
          throw new Error(errorDesc);
        }

        if (tokenHash) {
          const otpType =
            queryType === "recovery" || queryType === "email"
              ? queryType
              : "invite";
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: otpType,
          });
          if (error) throw error;
          // Clean token_hash from URL bar after verification
          window.history.replaceState({}, "", "/set-password");
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          window.history.replaceState({}, "", "/set-password");
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
          window.history.replaceState({}, "", "/set-password");
        } else {
          // Check if session already exists (e.g. from /auth/callback redirect)
          const { data } = await supabase.auth.getUser();
          if (!data.user) {
            throw new Error(
              "Your invitation or reset link is missing or has expired. Please request a new link."
            );
          }
        }

        if (!cancelled) {
          setSessionReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setLinkError(
            err instanceof Error
              ? err.message
              : "Unable to verify this setup link. Please request a fresh link."
          );
        }
      } finally {
        if (!cancelled) setVerifying(false);
      }
    }

    const timer = window.setTimeout(() => {
      void establishSessionFromLink();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (values: SetPasswordFormValues) => {
    setSubmitError(null);

    if (!isSupabaseConfigured()) {
      setDoneMessage("Password updated (Preview Mode). Redirecting to login...");
      window.setTimeout(() => router.push("/login"), 900);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSubmitError("Authentication client is unavailable.");
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: values.password,
    });

    if (error) {
      setSubmitError(error.message || "Could not save your password.");
      return;
    }

    await fetch("/api/auth/login-event", { method: "POST" }).catch(() => null);
    await refreshAuth();

    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const meData = meRes.ok ? await meRes.json() : null;
    const role = (meData?.user?.role as UserRole | undefined) ?? null;

    setDoneMessage("Password saved! Signing you in...");
    if (role) {
      router.push(ROLE_METADATA[role].dashboardPath);
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="w-full max-w-[440px]">
      <div className="crm-card rounded-2xl p-7 sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#4B5563]">
            <KeyRound className="size-3" />
            {flowMode === "recovery" ? "Password Recovery" : "Account Activation"}
          </div>
          <h1 className="pt-2 text-2xl font-semibold tracking-tight text-[#111827]">
            {flowMode === "recovery" ? "Set new password" : "Create your password"}
          </h1>
          <p className="text-xs leading-relaxed text-[#6B7280]">
            Choose a password (minimum 8 characters) to complete your GEA-SK CRM sign-in.
          </p>
        </div>

        {verifying ? (
          <div className="mt-8 flex flex-col items-center justify-center gap-2 py-8 text-xs text-[#6B7280]">
            <Loader2 className="size-6 animate-spin text-[#111827]" />
            Verifying your secure setup link...
          </div>
        ) : linkError ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-xs text-[#991B1B]">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{linkError}</span>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/forgot-password"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#111827] text-sm font-medium text-white hover:bg-[#1F2937]"
              >
                Request New Reset Link
              </Link>
              <Link
                href="/login"
                className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#374151] hover:bg-[#F9FAFB]"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : doneMessage ? (
          <div className="mt-6 flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#E6F4EA] px-4 py-3 text-sm font-medium text-[#137333]">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{doneMessage}</span>
          </div>
        ) : sessionReady ? (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {submitError && (
              <div className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="new-password" className="text-xs font-medium text-[#111827]">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  className="h-10 rounded-lg border-[#E5E7EB] bg-[#F9FAFB] pr-10 text-sm focus-visible:bg-white"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#B42318]">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-xs font-medium text-[#111827]">
                Confirm Password
              </Label>
              <Input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter password"
                className="h-10 rounded-lg border-[#E5E7EB] bg-[#F9FAFB] text-sm focus-visible:bg-white"
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-[#B42318]">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg bg-[#111827] text-sm font-medium text-white hover:bg-[#1F2937] cursor-pointer"
            >
              {isSubmitting ? "Saving password..." : "Save Password & Sign In"}
              <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
