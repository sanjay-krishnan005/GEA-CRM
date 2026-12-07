"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { ROLE_METADATA, ROLE_ORDER } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRole } from "@/types/crm";
import { cn } from "cn";

export function LoginForm() {
  const router = useRouter();
  const { setActiveRole } = useRoleContext();
  const [selectedPreviewRole, setSelectedPreviewRole] =
    useState<UserRole>("master_admin");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: ROLE_METADATA.master_admin.defaultUser.email,
      password: "PreviewPassword2026!",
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
    const roleToLaunch = values.roleHint ?? selectedPreviewRole;
    enterRoleWorkspace(roleToLaunch);
  };

  return (
    <div className="w-full max-w-[440px] space-y-6">
      <div className="crm-card rounded-3xl p-7 sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F0] px-2.5 py-1 text-[11px] font-medium text-[#555553]">
            <Lock className="size-3" />
            B2B Vendor & Verification Portal
          </div>
          <h1 className="pt-2 text-2xl font-semibold tracking-tight text-[#171717]">
            Sign in to GEA-SK CRM
          </h1>
          <p className="text-xs leading-relaxed text-[#777777]">
            Use credentials issued by your Master Admin or parent vendor. Phase 1
            runs with mock preview workspaces.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium text-[#171717]">
              Corporate Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-sm focus-visible:bg-white"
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
                className="text-xs font-medium text-[#171717]"
              >
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#777777] hover:text-[#171717]"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] pr-10 text-sm focus-visible:bg-white"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#777777] hover:text-[#171717] cursor-pointer"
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
            className="h-10 w-full rounded-xl bg-[#171717] text-sm font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
          >
            Sign in as {ROLE_METADATA[selectedPreviewRole].label}
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </form>

        <div className="mt-6 border-t border-[#E8E8E6] pt-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
              Development Role Preview
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#315FB8]">
              <ShieldCheck className="size-3" />
              Mock Session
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
                    "flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all cursor-pointer",
                    active
                      ? "border-[#171717] bg-[#171717] text-white"
                      : "border-[#E8E8E6] bg-[#FAFAFA] text-[#171717] hover:bg-white"
                  )}
                >
                  <span className="text-xs font-semibold">{meta.label}</span>
                  <span
                    className={cn(
                      "text-[10px]",
                      active ? "text-white/75" : "text-[#777777]"
                    )}
                  >
                    {meta.badgeText}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] text-[#777777]">
            Select a role above to pre-fill credentials, or click{" "}
            <button
              type="button"
              onClick={() => enterRoleWorkspace(selectedPreviewRole)}
              className="font-semibold text-[#171717] underline underline-offset-2 cursor-pointer"
            >
              enter workspace directly
            </button>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
