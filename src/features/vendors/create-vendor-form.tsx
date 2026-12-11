"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import {
  createVendorSchema,
  type CreateVendorFormValues,
} from "@/lib/validation/vendor-schema";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

function buildTemporaryPassword(): string {
  const words = ["Nordic", "Vertex", "Harbor", "Summit", "Beacon"];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${word}-${num}!Gea`;
}

export function CreateVendorForm() {
  const [tempPassword, setTempPassword] = useState("Summit-4829!Gea");
  const [assignedReviewerId, setAssignedReviewerId] = useState<string>(
    MOCK_REVIEWERS[0].id
  );
  const [copied, setCopied] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<{
    companyName: string;
    email: string;
    password: string;
    reviewerName: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateVendorFormValues>({
    resolver: zodResolver(createVendorSchema),
    mode: "onTouched",
  });

  const selectedReviewer =
    MOCK_REVIEWERS.find((r) => r.id === assignedReviewerId) ?? MOCK_REVIEWERS[0];

  function handleCopyPassword() {
    try {
      navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  function onSubmit(values: CreateVendorFormValues) {
    setCreatedAccount({
      companyName: values.companyName,
      email: values.primaryContactEmail,
      password: tempPassword,
      reviewerName: selectedReviewer.fullName,
    });
  }

  if (createdAccount) {
    return (
      <div className="space-y-5">
        <PageHeader title="Vendor Created" />
        <div className="crm-card max-w-lg rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#DDF3E3] text-[#237A43]">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#171717]">
                {createdAccount.companyName}
              </h2>
              <p className="text-xs text-[#777777]">Account &amp; reviewer ready</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#777777]">Email</span>
              <span className="font-semibold text-[#171717]">
                {createdAccount.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#777777]">Password</span>
              <span className="font-mono font-semibold text-[#171717]">
                {createdAccount.password}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-2">
              <span className="text-[#777777]">Reviewer (Private)</span>
              <span className="font-semibold text-[#315FB8]">
                {createdAccount.reviewerName}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              render={<Link href="/admin/vendors" />}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white"
            >
              All Vendors
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setTempPassword(buildTemporaryPassword());
                setCreatedAccount(null);
              }}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              Add Another
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Add Vendor"
        actions={
          <Button
            variant="outline"
            render={<Link href="/admin/vendors" />}
            className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs"
          >
            <ArrowLeft className="mr-1.5 size-3.5" />
            Vendors
          </Button>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="crm-card max-w-2xl rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="companyName" className="text-xs font-medium">
              Company Name *
            </Label>
            <Input
              id="companyName"
              placeholder="Nordic Precision Logistics"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("companyName")}
            />
            {errors.companyName && (
              <p className="text-xs text-[#B42318]">
                {errors.companyName.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="registrationNumber" className="text-xs font-medium">
              Registration / Tax ID *
            </Label>
            <Input
              id="registrationNumber"
              placeholder="SE-559102-8841"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("registrationNumber")}
            />
            {errors.registrationNumber && (
              <p className="text-xs text-[#B42318]">
                {errors.registrationNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="primaryContactName" className="text-xs font-medium">
              Contact Name *
            </Label>
            <Input
              id="primaryContactName"
              placeholder="Marcus Thorne"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("primaryContactName")}
            />
            {errors.primaryContactName && (
              <p className="text-xs text-[#B42318]">
                {errors.primaryContactName.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="primaryContactEmail" className="text-xs font-medium">
              Contact Email *
            </Label>
            <Input
              id="primaryContactEmail"
              type="email"
              placeholder="contact@company.com"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("primaryContactEmail")}
            />
            {errors.primaryContactEmail && (
              <p className="text-xs text-[#B42318]">
                {errors.primaryContactEmail.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="country" className="text-xs font-medium">
              Country *
            </Label>
            <Input
              id="country"
              placeholder="Sweden"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("country")}
            />
            {errors.country && (
              <p className="text-xs text-[#B42318]">{errors.country.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="industrySector" className="text-xs font-medium">
              Industry *
            </Label>
            <Input
              id="industrySector"
              placeholder="Education & Partner Services"
              className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
              {...register("industrySector")}
            />
            {errors.industrySector && (
              <p className="text-xs text-[#B42318]">
                {errors.industrySector.message}
              </p>
            )}
          </div>
        </div>

        {/* Login Password */}
        <div className="border-t border-[#E8E8E6] pt-4 space-y-2">
          <Label htmlFor="tempPassword" className="text-xs font-medium">
            Temporary Password *
          </Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="tempPassword"
              value={tempPassword}
              onChange={(e) => setTempPassword(e.target.value)}
              className="h-9 flex-1 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setTempPassword(buildTemporaryPassword())}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              <RefreshCw className="mr-1.5 size-3.5" />
              Generate
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyPassword}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              <Copy className="mr-1.5 size-3.5" />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>

        {/* Verification Team Selector */}
        <div className="border-t border-[#E8E8E6] pt-4 space-y-2.5">
          <Label className="text-xs font-medium">
            Assign Verification Reviewer (Private) *
          </Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {MOCK_REVIEWERS.map((rev) => {
              const active = rev.id === assignedReviewerId;
              return (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setAssignedReviewerId(rev.id)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer",
                    active
                      ? "border-[#171717] bg-[#171717] text-white"
                      : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                  )}
                >
                  <p className="text-xs font-semibold">{rev.reviewerCode}</p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      active ? "text-white/80" : "text-[#777777]"
                    )}
                  >
                    {rev.activeAssignments} active
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E8E8E6] pt-4">
          <Button
            type="submit"
            className="h-9 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
          >
            <KeyRound className="mr-1.5 size-3.5" />
            Create Vendor Account
          </Button>
        </div>
      </form>
    </div>
  );
}
