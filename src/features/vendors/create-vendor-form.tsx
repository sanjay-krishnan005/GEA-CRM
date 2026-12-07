"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import {
  createVendorSchema,
  type CreateVendorFormValues,
} from "@/lib/validation/vendor-schema";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

const STEPS = [
  { id: 1, title: "Vendor Information" },
  { id: 2, title: "Create Vendor Login" },
  { id: 3, title: "Review Information" },
] as const;

function buildTemporaryPassword(): string {
  const words = ["Nordic", "Vertex", "Harbor", "Summit", "Beacon"];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${word}-${num}!Gea`;
}

export function CreateVendorForm() {
  const [step, setStep] = useState(1);
  const [tempPassword, setTempPassword] = useState("Summit-4829!Gea");
  const [copied, setCopied] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<{
    companyName: string;
    email: string;
    password: string;
  } | null>(null);

  const {
    register,
    trigger,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CreateVendorFormValues>({
    resolver: zodResolver(createVendorSchema),
    mode: "onTouched",
  });

  async function handleNext() {
    if (step === 1) {
      const ok = await trigger();
      if (!ok) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      if (tempPassword.trim().length < 8) return;
      setStep(3);
    }
  }

  function handleCopyPassword() {
    try {
      navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  function handleCreateAccount() {
    const v = getValues();
    setCreatedAccount({
      companyName: v.companyName,
      email: v.primaryContactEmail,
      password: tempPassword,
    });
  }

  if (createdAccount) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Vendor Account Created"
          description="Share these initial sign-in details with the vendor so they can log in and start their application."
        />

        <div className="crm-card max-w-xl rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3 text-[#237A43]">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#DDF3E3]">
              <CheckCircle2 className="size-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#171717]">
                {createdAccount.companyName}
              </h2>
              <p className="text-xs text-[#777777]">
                Vendor login is ready for preview testing
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#777777]">Login Email</span>
              <span className="font-semibold text-[#171717]">
                {createdAccount.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#777777]">Temporary Password</span>
              <span className="font-mono font-semibold text-[#171717]">
                {createdAccount.password}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              render={<Link href="/admin/vendors" />}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white"
            >
              View All Vendors
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setTempPassword(buildTemporaryPassword());
                setCreatedAccount(null);
                setStep(1);
              }}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              Add Another Vendor
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const values = getValues();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Vendor"
        description="Follow three simple steps to enter company details, set up their login, and create the vendor account."
        actions={
          <Button
            variant="outline"
            render={<Link href="/admin/vendors" />}
            className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs"
          >
            <ArrowLeft className="mr-1.5 size-3.5" />
            Back to Vendors
          </Button>
        }
      />

      {/* Step Indicator */}
      <div className="crm-card max-w-2xl rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          {STEPS.map((item, idx) => {
            const done = item.id < step;
            const active = item.id === step;
            return (
              <React.Fragment key={item.id}>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                      done && "bg-[#DDF3E3] text-[#237A43]",
                      active && "bg-[#171717] text-white",
                      !done && !active && "bg-[#EFEFED] text-[#777777]"
                    )}
                  >
                    {done ? <Check className="size-3.5" /> : item.id}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      active ? "text-[#171717] font-semibold" : "text-[#777777]"
                    )}
                  >
                    {item.title}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={cn(
                      "h-px flex-1",
                      item.id < step ? "bg-[#237A43]" : "bg-[#E8E8E6]"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="crm-card max-w-2xl rounded-2xl p-6 space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#171717]">
              Step 1: Enter Vendor Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="companyName" className="text-xs font-medium">
                  Company Legal Name *
                </Label>
                <Input
                  id="companyName"
                  placeholder="e.g. Nordic Precision Logistics"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("companyName")}
                />
                {errors.companyName && (
                  <p className="text-xs text-[#B42318]">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="registrationNumber" className="text-xs font-medium">
                  Registration / Tax ID *
                </Label>
                <Input
                  id="registrationNumber"
                  placeholder="e.g. SE-559102-8841"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("registrationNumber")}
                />
                {errors.registrationNumber && (
                  <p className="text-xs text-[#B42318]">
                    {errors.registrationNumber.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="primaryContactName" className="text-xs font-medium">
                  Primary Contact Name *
                </Label>
                <Input
                  id="primaryContactName"
                  placeholder="e.g. Marcus Thorne"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("primaryContactName")}
                />
                {errors.primaryContactName && (
                  <p className="text-xs text-[#B42318]">
                    {errors.primaryContactName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="primaryContactEmail" className="text-xs font-medium">
                  Primary Contact Email *
                </Label>
                <Input
                  id="primaryContactEmail"
                  type="email"
                  placeholder="contact@company.com"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("primaryContactEmail")}
                />
                {errors.primaryContactEmail && (
                  <p className="text-xs text-[#B42318]">
                    {errors.primaryContactEmail.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="country" className="text-xs font-medium">
                  Country *
                </Label>
                <Input
                  id="country"
                  placeholder="e.g. Sweden"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("country")}
                />
                {errors.country && (
                  <p className="text-xs text-[#B42318]">{errors.country.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="industrySector" className="text-xs font-medium">
                  Industry *
                </Label>
                <Input
                  id="industrySector"
                  placeholder="e.g. Cold-Chain & Freight"
                  className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("industrySector")}
                />
                {errors.industrySector && (
                  <p className="text-xs text-[#B42318]">
                    {errors.industrySector.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#171717]">
              Step 2: Create the Vendor Login
            </h2>
            <p className="text-xs text-[#777777]">
              This login lets the vendor sign in for the first time and complete their application.
            </p>

            <div className="space-y-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4">
              <div>
                <p className="text-[11px] text-[#777777]">Sign-In Email</p>
                <p className="mt-0.5 text-sm font-semibold text-[#171717]">
                  {values.primaryContactEmail}
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tempPassword" className="text-xs font-medium">
                  Initial Temporary Password *
                </Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id="tempPassword"
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    className="h-10 flex-1 rounded-xl border-[#E8E8E6] bg-white font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setTempPassword(buildTemporaryPassword())}
                    className="h-10 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                  >
                    <RefreshCw className="mr-1.5 size-3.5" />
                    Generate
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyPassword}
                    className="h-10 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                  >
                    <Copy className="mr-1.5 size-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#171717]">
              Step 3: Review & Create Vendor Account
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1 text-xs">
                <p className="font-semibold text-[#171717]">Company Details</p>
                <p className="text-[#555553]">{values.companyName}</p>
                <p className="text-[#777777]">ID: {values.registrationNumber}</p>
                <p className="text-[#777777]">
                  {values.industrySector} · {values.country}
                </p>
              </div>
              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1 text-xs">
                <p className="font-semibold text-[#171717]">Login Details</p>
                <p className="text-[#555553]">{values.primaryContactName}</p>
                <p className="text-[#777777]">{values.primaryContactEmail}</p>
                <p className="font-mono text-[#171717]">
                  Password: {tempPassword}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-4">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              <ArrowLeft className="mr-1.5 size-3.5" />
              Back
            </Button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              Continue
              <ArrowRight className="ml-1.5 size-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleCreateAccount}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              <KeyRound className="mr-1.5 size-3.5" />
              Create Vendor Account
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
