"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { ROLE_METADATA, ROLE_ORDER } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import {
  createSupabaseBrowserClient,
  isDemoModeEnabled,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRole } from "@/types/crm";
import { cn } from "cn";

export function LoginForm() {
  const router = useRouter();
  const { setActiveRole, refreshAuth } = useRoleContext();
  const [selectedPreviewRole, setSelectedPreviewRole] =
    useState<UserRole>("master_admin");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const liveBackend = isSupabaseConfigured();
  const showPreviewRoles = isDemoModeEnabled();

  useEffect(() => {
    const hash = window.location.hash;
    const search = window.location.search;
    if (
      hash.includes("type=invite") ||
      hash.includes("type=recovery") ||
      hash.includes("access_token=")
    ) {
      router.replace(`/set-password${hash}`);
    } else if (search.includes("code=") || search.includes("token_hash=")) {
      router.replace(`/set-password${search}`);
    }
  }, [router]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: showPreviewRoles ? ROLE_METADATA.master_admin.defaultUser.email : "",
      password: showPreviewRoles ? "PreviewPassword2026!" : "",
      roleHint: "master_admin",
    },
  });

  function handleSelectPreviewRole(role: UserRole) {
    setSelectedPreviewRole(role);
    setValue("roleHint", role);
    setValue("email", ROLE_METADATA[role].defaultUser.email, {
      shouldValidate: true,
    });
  }

  function enterRoleWorkspace(role: UserRole) {
    setActiveRole(role);
    router.push(ROLE_METADATA[role].dashboardPath);
  }

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);

    if (liveBackend) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setAuthError("Supabase client is unavailable.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        setAuthError(error.message || "Invalid email or password.");
        return;
      }

      void fetch("/api/auth/login-event", { method: "POST" }).catch(() => null);
      const verifiedProfile = await refreshAuth();
      if (!verifiedProfile) {
        setAuthError(
          "Your account profile could not be verified. Please retry in a moment or contact Super Admin."
        );
        return;
      }
      router.replace(ROLE_METADATA[verifiedProfile.role].dashboardPath);
      return;
    }

    // Preview Mode fallback when Supabase keys are not yet configured
    const roleToLaunch = values.roleHint ?? selectedPreviewRole;
    enterRoleWorkspace(roleToLaunch);
  };

  return (
    <div className="w-full max-w-[440px] space-y-6">
      <div className="crm-card rounded-2xl p-7 sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#4B5563]">
            <Lock className="size-3" />
            Global Education Alliance Platform
          </div>
          <h1 className="pt-2 text-2xl font-semibold tracking-tight text-[#111827]">
            Sign in to GEA-SK CRM
          </h1>
          <p className="text-xs leading-relaxed text-[#6B7280]">
            {liveBackend
              ? "Sign in with your GEA-SK credentials issued via invitation."
              : "Use credentials issued by your Super Admin or choose a preview workspace below."}
          </p>
        </div>

        {authError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium text-[#111827]">
              Corporate Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className="h-10 rounded-lg border-[#E5E7EB] bg-[#F9FAFB] text-sm focus-visible:bg-white"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-[#B42318]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-[#111827]"
              >
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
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

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 w-full rounded-lg bg-[#111827] text-sm font-medium text-white hover:bg-[#1F2937] cursor-pointer"
          >
            {liveBackend
              ? isSubmitting
                ? "Signing in..."
                : "Sign in"
              : `Sign in as ${ROLE_METADATA[selectedPreviewRole].label}`}
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </form>

        {showPreviewRoles && !liveBackend && (
          <div className="mt-6 border-t border-[#E5E7EB] pt-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Development Role Preview
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#1A73E8]">
                <ShieldCheck className="size-3" />
                Preview Mode
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {ROLE_ORDER.map((role) => {
                const meta = ROLE_METADATA[role];
                const active = role === selectedPreviewRole;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectPreviewRole(role)}
                    onDoubleClick={() => enterRoleWorkspace(role)}
                    className={cn(
                      "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-all cursor-pointer",
                      active
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111827] hover:bg-white"
                    )}
                  >
                    <span className="text-xs font-semibold">{meta.label}</span>
                    <span
                      className={cn(
                        "text-[10px]",
                        active ? "text-white/75" : "text-[#6B7280]"
                      )}
                    >
                      {meta.badgeText}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[11px] text-[#6B7280]">
              Select a role above to pre-fill credentials, or click{" "}
              <button
                type="button"
                onClick={() => enterRoleWorkspace(selectedPreviewRole)}
                className="font-semibold text-[#111827] underline underline-offset-2 cursor-pointer"
              >
                enter workspace directly
              </button>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
