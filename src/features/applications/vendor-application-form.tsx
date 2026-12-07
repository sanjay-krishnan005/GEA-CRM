"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Pencil,
  RotateCcw,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { MOCK_SUB_VENDORS } from "@/features/sub-vendors/mock-sub-vendors";
import {
  applicationWizardSchema,
  type ApplicationWizardValues,
} from "@/lib/validation/application-schema";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrencyUsd } from "@/lib/utils/format";
import { cn } from "cn";

const DRAFT_STORAGE_KEY = "gea_sk_vendor_application_wizard_v1";

const WIZARD_STEPS = [
  { id: 1, title: "Company Info", shortLabel: "Company" },
  { id: 2, title: "B2B Info", shortLabel: "B2B Info" },
  { id: 3, title: "Payment Info", shortLabel: "Payment" },
  { id: 4, title: "Upload Documents", shortLabel: "Documents" },
  { id: 5, title: "Review & Submit", shortLabel: "Review" },
] as const;

interface DocSlot {
  key: string;
  label: string;
  required: boolean;
  helperText: string;
  sampleFileName: string;
}

const DOCUMENT_SLOTS: DocSlot[] = [
  {
    key: "incorporation",
    label: "Certificate of Incorporation",
    required: true,
    helperText: "Official company registration certificate (PDF or image).",
    sampleFileName: "NordicPrecision_Incorporation_2026.pdf",
  },
  {
    key: "tax_standing",
    label: "Tax & Good Standing Certificate",
    required: true,
    helperText: "Current year tax compliance statement.",
    sampleFileName: "NordicPrecision_Tax_Compliance_2026.pdf",
  },
  {
    key: "quality_cert",
    label: "Quality or Industry Certificate",
    required: false,
    helperText: "For example ISO-9001 or safety accreditation, if applicable.",
    sampleFileName: "NordicPrecision_ISO9001.pdf",
  },
  {
    key: "payment_receipt",
    label: "Payment Confirmation Receipt",
    required: false,
    helperText: "Attach bank transfer receipt if payment has already been sent.",
    sampleFileName: "Wire_Transfer_Receipt_2026.pdf",
  },
];

interface AttachedDocFile {
  name: string;
  sizeLabel: string;
}

const DEFAULT_VALUES: ApplicationWizardValues = {
  legalEntityName: "Nordic Precision Logistics AB",
  registrationNumber: "SE-559102-8841",
  country: "Sweden",
  contactName: "Marcus Thorne",
  contactEmail: "m.thorne@nordicprecision.io",
  title: "",
  businessCategory: "Industrial Logistics",
  operatingRegion: "Northern Europe",
  b2bScopeSummary: "",
  assignSubVendorId: "",
  paymentType: "Onboarding Fee",
  paymentAmountUsd: 3500,
  paymentMethod: "Wire Transfer",
  paymentReference: "",
};

const STEP_FIELDS: Record<number, Array<keyof ApplicationWizardValues>> = {
  1: [
    "legalEntityName",
    "registrationNumber",
    "country",
    "contactName",
    "contactEmail",
  ],
  2: ["title", "businessCategory", "operatingRegion", "b2bScopeSummary"],
  3: ["paymentType", "paymentAmountUsd", "paymentMethod"],
};

export function VendorApplicationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [attachedDocs, setAttachedDocs] = useState<
    Record<string, AttachedDocFile>
  >({});
  const [docError, setDocError] = useState<string | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>(
    "Draft saved automatically"
  );
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const subVendors = MOCK_SUB_VENDORS.filter(
    (s) => s.parentVendorId === "vnd-001"
  );

  const {
    register,
    trigger,
    watch,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationWizardSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  });

  // Restore saved draft on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        values?: Partial<ApplicationWizardValues>;
        docs?: Record<string, AttachedDocFile>;
        step?: number;
      };
      if (parsed.values) {
        reset({ ...DEFAULT_VALUES, ...parsed.values });
      }
      if (parsed.docs) {
        setAttachedDocs(parsed.docs);
      }
      if (parsed.step && parsed.step >= 1 && parsed.step <= 5) {
        setCurrentStep(parsed.step);
      }
    } catch {
      // Ignore malformed localStorage drafts
    }
  }, [reset]);

  // Auto-save draft whenever form values change
  useEffect(() => {
    if (submittedAppId) return;
    const subscription = watch((nextValues) => {
      try {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            values: nextValues,
            docs: attachedDocs,
            step: currentStep,
          })
        );
        const timeStr = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastSavedLabel(`Draft saved at ${timeStr}`);
      } catch {
        // Ignore storage quota issues
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, attachedDocs, currentStep, submittedAppId]);

  // Auto-save when docs or step change
  useEffect(() => {
    if (submittedAppId) return;
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          values: getValues(),
          docs: attachedDocs,
          step: currentStep,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [attachedDocs, currentStep, submittedAppId, getValues]);

  const missingItems = useMemo(() => {
    if (currentStep !== 5) return [];
    const missing: string[] = [];
    const v = getValues();
    if (!v.legalEntityName?.trim()) missing.push("Company legal name (Step 1)");
    if (!v.registrationNumber?.trim()) missing.push("Registration ID (Step 1)");
    if (!v.title?.trim()) missing.push("Application title (Step 2)");
    if (!v.b2bScopeSummary?.trim() || v.b2bScopeSummary.trim().length < 10) {
      missing.push("B2B description (Step 2)");
    }
    if (!v.paymentAmountUsd || Number(v.paymentAmountUsd) <= 0) {
      missing.push("Payment amount (Step 3)");
    }
    for (const slot of DOCUMENT_SLOTS) {
      if (slot.required && !attachedDocs[slot.key]) {
        missing.push(`${slot.label} (Step 4)`);
      }
    }
    return missing;
  }, [getValues, attachedDocs, currentStep]);

  async function handleContinue() {
    if (currentStep <= 3) {
      const fields = STEP_FIELDS[currentStep];
      const isValid = await trigger(fields);
      if (!isValid) return;
    }

    if (currentStep === 4) {
      const missingRequiredDocs = DOCUMENT_SLOTS.filter(
        (slot) => slot.required && !attachedDocs[slot.key]
      );
      if (missingRequiredDocs.length > 0) {
        setDocError(
          `Please attach the required documents before continuing: ${missingRequiredDocs
            .map((d) => d.label)
            .join(", ")}.`
        );
        return;
      }
      setDocError(null);
    }

    setCurrentStep((prev) => Math.min(5, prev + 1));
  }

  function handleBack() {
    setDocError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  }

  function handleFileChange(
    slotKey: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(12, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setAttachedDocs((prev) => ({
      ...prev,
      [slotKey]: { name: file.name, sizeLabel },
    }));
    setDocError(null);
  }

  function attachSampleFile(slot: DocSlot) {
    setAttachedDocs((prev) => ({
      ...prev,
      [slot.key]: { name: slot.sampleFileName, sizeLabel: "1.4 MB" },
    }));
    setDocError(null);
  }

  function removeAttachedFile(slotKey: string) {
    setAttachedDocs((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
  }

  function handleResetDraft() {
    reset(DEFAULT_VALUES);
    setAttachedDocs({});
    setDocError(null);
    setCurrentStep(1);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  async function handleFinalSubmit() {
    const allFieldsValid = await trigger();
    if (!allFieldsValid || missingItems.length > 0) {
      setDocError("Please complete all required items before submitting.");
      return;
    }
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSubmittedAppId("GEA-2026-000009");
  }

  if (submittedAppId) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Submitted"
          description="Your application has been submitted and assigned a permanent tracking ID."
        />
        <div className="crm-card max-w-2xl rounded-2xl p-8 text-center space-y-5">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#DDF3E3] text-[#237A43]">
            <CheckCircle2 className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#237A43]">
              Submitted Successfully
            </p>
            <h2 className="text-xl font-semibold text-[#171717]">
              Application ID: <span className="font-mono">{submittedAppId}</span>
            </h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#777777]">
              Our team will assign an independent reviewer shortly. You will be
              notified here and by email when the status changes.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              render={<Link href="/vendor/dashboard" />}
              className="h-10 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white"
            >
              Back to Dashboard
            </Button>
            <Button
              variant="outline"
              render={<Link href="/vendor/applications" />}
              className="h-10 rounded-xl border-[#E8E8E6] bg-white px-5 text-xs font-medium"
            >
              Track My Applications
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
        title="Create Application"
        description="Complete one simple step at a time. Your answers are saved automatically as a draft."
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E6] bg-white px-3 py-1.5 text-[11px] font-medium text-[#555553]">
              <Check className="size-3 text-[#237A43]" />
              {lastSavedLabel}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={handleResetDraft}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              <RotateCcw className="mr-1.5 size-3.5" />
              Start Over
            </Button>
          </div>
        }
      />

      {/* 5-Step Progress Indicator */}
      <div className="crm-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {WIZARD_STEPS.map((step, index) => {
            const isDone = step.id < currentStep;
            const isActive = step.id === currentStep;
            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (step.id <= currentStep) {
                      setCurrentStep(step.id);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors shrink-0",
                    step.id <= currentStep ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                      isDone && "bg-[#DDF3E3] text-[#237A43]",
                      isActive && "bg-[#171717] text-white",
                      !isDone && !isActive && "bg-[#EFEFED] text-[#777777]"
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : step.id}
                  </span>
                  <div className="leading-tight">
                    <p
                      className={cn(
                        "text-xs font-semibold whitespace-nowrap",
                        isActive ? "text-[#171717]" : "text-[#777777]"
                      )}
                    >
                      {step.shortLabel}
                    </p>
                    <p className="hidden md:block text-[10px] text-[#999996]">
                      Step {step.id} of 5
                    </p>
                  </div>
                </button>
                {index < WIZARD_STEPS.length - 1 && (
                  <div
                    className={cn(
                      "h-px min-w-4 flex-1",
                      step.id < currentStep ? "bg-[#237A43]" : "bg-[#E8E8E6]"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Active Step Card */}
      <div className="crm-card max-w-3xl rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
              Step {currentStep} of 5
            </p>
            <h2 className="mt-0.5 text-lg font-semibold text-[#171717]">
              {WIZARD_STEPS[currentStep - 1].title}
            </h2>
          </div>
          <span className="text-[11px] text-[#777777]">
            * Required field
          </span>
        </div>

        {/* STEP 1: Company Information */}
        {currentStep === 1 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="legalEntityName" className="text-xs font-medium">
                Legal Company Name *
              </Label>
              <Input
                id="legalEntityName"
                placeholder="Enter registered company name"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("legalEntityName")}
              />
              {errors.legalEntityName && (
                <p className="text-xs text-[#B42318]">
                  {errors.legalEntityName.message}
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
              <Label htmlFor="contactName" className="text-xs font-medium">
                Primary Contact Name *
              </Label>
              <Input
                id="contactName"
                placeholder="Full name"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("contactName")}
              />
              {errors.contactName && (
                <p className="text-xs text-[#B42318]">
                  {errors.contactName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contactEmail" className="text-xs font-medium">
                Work Email *
              </Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="name@company.com"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("contactEmail")}
              />
              {errors.contactEmail && (
                <p className="text-xs text-[#B42318]">
                  {errors.contactEmail.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: B2B Information */}
        {currentStep === 2 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title" className="text-xs font-medium">
                Application Title *
              </Label>
              <Input
                id="title"
                placeholder="e.g. 2027 Nordic Cold-Chain Supplier Application"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-[#B42318]">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="businessCategory" className="text-xs font-medium">
                Business Category *
              </Label>
              <Input
                id="businessCategory"
                placeholder="e.g. Industrial Logistics"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("businessCategory")}
              />
              {errors.businessCategory && (
                <p className="text-xs text-[#B42318]">
                  {errors.businessCategory.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="operatingRegion" className="text-xs font-medium">
                Operating Region *
              </Label>
              <Input
                id="operatingRegion"
                placeholder="e.g. Northern Europe"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("operatingRegion")}
              />
              {errors.operatingRegion && (
                <p className="text-xs text-[#B42318]">
                  {errors.operatingRegion.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b2bScopeSummary" className="text-xs font-medium">
                What products or services will you provide? *
              </Label>
              <Textarea
                id="b2bScopeSummary"
                placeholder="Write a short summary in plain words..."
                className="min-h-24 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("b2bScopeSummary")}
              />
              {errors.b2bScopeSummary && (
                <p className="text-xs text-[#B42318]">
                  {errors.b2bScopeSummary.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="assignSubVendorId" className="text-xs font-medium">
                Assign a Team Helper / Sub-vendor{" "}
                <span className="font-normal text-[#777777]">(Optional)</span>
              </Label>
              <select
                id="assignSubVendorId"
                className="h-10 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                {...register("assignSubVendorId")}
              >
                <option value="">
                  No helper needed — I will complete this myself
                </option>
                {subVendors.map((sub) => (
                  <option key={sub.id} value={sub.fullName}>
                    {sub.fullName} ({sub.department})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* STEP 3: Payment Information */}
        {currentStep === 3 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="paymentType" className="text-xs font-medium">
                Payment Type *
              </Label>
              <select
                id="paymentType"
                className="h-10 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                {...register("paymentType")}
              >
                <option value="Onboarding Fee">Onboarding Fee</option>
                <option value="Annual Compliance">Annual Compliance</option>
                <option value="B2B Escrow Deposit">B2B Escrow Deposit</option>
              </select>
              {errors.paymentType && (
                <p className="text-xs text-[#B42318]">
                  {errors.paymentType.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="paymentMethod" className="text-xs font-medium">
                Payment Method *
              </Label>
              <select
                id="paymentMethod"
                className="h-10 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                {...register("paymentMethod")}
              >
                <option value="Wire Transfer">Bank Wire Transfer</option>
                <option value="ACH">ACH Bank Transfer</option>
                <option value="Corporate Card">Corporate Card</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="paymentAmountUsd" className="text-xs font-medium">
                Payment Amount (USD) *
              </Label>
              <Input
                id="paymentAmountUsd"
                type="number"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("paymentAmountUsd")}
              />
              {errors.paymentAmountUsd && (
                <p className="text-xs text-[#B42318]">
                  {errors.paymentAmountUsd.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="paymentReference" className="text-xs font-medium">
                Transfer Reference Number{" "}
                <span className="font-normal text-[#777777]">(Optional)</span>
              </Label>
              <Input
                id="paymentReference"
                placeholder="e.g. TXN-2026-9950"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                {...register("paymentReference")}
              />
            </div>
          </div>
        )}

        {/* STEP 4: Upload Documents */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <p className="text-xs text-[#777777]">
              Attach your supporting files below. Required documents must be attached before submitting.
            </p>

            {docError && (
              <div className="flex items-start gap-2 rounded-xl border border-[#F4C2C2] bg-[#FCE8E8] px-3.5 py-2.5 text-xs text-[#B42318]">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{docError}</span>
              </div>
            )}

            <div className="space-y-3">
              {DOCUMENT_SLOTS.map((slot) => {
                const file = attachedDocs[slot.key];
                return (
                  <div
                    key={slot.key}
                    className="flex flex-col gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#171717]">
                          {slot.label}
                        </span>
                        <NeutralToneBadge
                          label={slot.required ? "Required" : "Optional"}
                          tone={slot.required ? "warning" : "neutral"}
                        />
                      </div>
                      <p className="text-[11px] text-[#777777]">
                        {slot.helperText}
                      </p>
                      {file && (
                        <p className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#237A43]">
                          <FileText className="size-3.5" />
                          {file.name} ({file.sizeLabel})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {file ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeAttachedFile(slot.key)}
                          className="h-8 rounded-xl border-[#E8E8E6] bg-white text-xs text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="mr-1 size-3.5" />
                          Remove
                        </Button>
                      ) : (
                        <>
                          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8E8E6] bg-white px-3 text-xs font-medium text-[#171717] hover:bg-[#F5F5F3]">
                            <Upload className="size-3.5" />
                            Choose File
                            <input
                              type="file"
                              className="sr-only"
                              onChange={(e) => handleFileChange(slot.key, e)}
                            />
                          </label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => attachSampleFile(slot)}
                            className="h-8 rounded-xl text-xs text-[#555553] cursor-pointer"
                          >
                            Use Sample File
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Review and Submit */}
        {currentStep === 5 && (
          <div className="space-y-4">
            {missingItems.length > 0 ? (
              <div className="rounded-xl border border-[#F5DFAF] bg-[#FFF0D6]/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#9A6819]">
                  Missing Required Information
                </p>
                <ul className="list-disc pl-4 text-xs text-[#6E490D] space-y-0.5">
                  {missingItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-[#BEE5C9] bg-[#DDF3E3] px-4 py-3 text-xs font-medium text-[#237A43]">
                <CheckCircle2 className="size-4 shrink-0" />
                Everything looks complete and ready to submit.
              </div>
            )}

            {docError && (
              <p className="text-xs text-[#B42318]">{docError}</p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171717]">
                    1. Company Information
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8] hover:underline cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="text-xs text-[#555553]">{values.legalEntityName}</p>
                <p className="text-[11px] text-[#777777]">
                  ID: {values.registrationNumber} · {values.country}
                </p>
                <p className="text-[11px] text-[#777777]">
                  {values.contactName} ({values.contactEmail})
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171717]">
                    2. B2B Information
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8] hover:underline cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="text-xs font-medium text-[#171717]">
                  {values.title || "Not entered"}
                </p>
                <p className="text-[11px] text-[#777777]">
                  {values.businessCategory} · {values.operatingRegion}
                </p>
                <p className="text-[11px] text-[#777777]">
                  Helper: {values.assignSubVendorId || "None (self-completed)"}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171717]">
                    3. Payment Information
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8] hover:underline cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="text-xs font-medium text-[#171717]">
                  {values.paymentType} —{" "}
                  {formatCurrencyUsd(Number(values.paymentAmountUsd || 0))}
                </p>
                <p className="text-[11px] text-[#777777]">
                  Method: {values.paymentMethod}
                  {values.paymentReference
                    ? ` · Ref: ${values.paymentReference}`
                    : ""}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171717]">
                    4. Documents
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8] hover:underline cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="text-xs text-[#555553]">
                  {Object.keys(attachedDocs).length} of {DOCUMENT_SLOTS.length}{" "}
                  files attached
                </p>
                <div className="space-y-0.5 text-[11px] text-[#777777]">
                  {Object.entries(attachedDocs).map(([key, file]) => (
                    <p key={key} className="truncate">
                      • {file.name}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-5">
          {currentStep > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              className="h-10 rounded-xl border-[#E8E8E6] bg-white px-4 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="mr-1.5 size-3.5" />
              Back
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              render={<Link href="/vendor/dashboard" />}
              className="h-10 rounded-xl border-[#E8E8E6] bg-white px-4 text-xs font-medium"
            >
              Cancel
            </Button>
          )}

          {currentStep < 5 ? (
            <Button
              type="button"
              onClick={handleContinue}
              className="h-10 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              Continue
              <ArrowRight className="ml-1.5 size-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={missingItems.length > 0}
              onClick={handleFinalSubmit}
              className="h-10 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white hover:bg-[#2B2B2B] disabled:opacity-45 cursor-pointer"
            >
              <Send className="mr-1.5 size-3.5" />
              Submit Application
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
