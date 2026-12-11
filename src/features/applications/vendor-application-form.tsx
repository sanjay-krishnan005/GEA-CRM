"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  GraduationCap,
  Handshake,
  Pencil,
  Plus,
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
import {
  DocumentViewerDialog,
  type PreviewableDocument,
} from "@/components/common/document-viewer-dialog";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ApplicationType } from "@/types/crm";
import { cn } from "cn";

const DRAFT_STORAGE_KEY = "gea_sk_application_wizard_v4";

const WIZARD_STEPS = [
  { id: 1, title: "Type & Full Details" },
  { id: 2, title: "Bank & Documents" },
  { id: 3, title: "Review & Submit" },
] as const;

const APPLICATION_TYPES: Array<{
  type: ApplicationType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: "Student Dossier", label: "Student & Marksheets", icon: GraduationCap },
  { type: "Company Registration", label: "Company Registration", icon: Building2 },
  { type: "B2B Partner Case", label: "Partner Case", icon: Handshake },
];

const QUICK_DOC_SUGGESTIONS: Record<ApplicationType, string[]> = {
  "Student Dossier": [
    "10th Marksheet",
    "12th Marksheet",
    "Degree Transcript",
    "Passport / ID",
    "Offer Letter",
  ],
  "Company Registration": [
    "Certificate of Incorporation",
    "Tax / VAT Certificate",
    "Bank IBAN Letter",
    "Address Proof",
  ],
  "B2B Partner Case": [
    "Trade License",
    "Partner Agreement",
    "Tax Registration",
    "Bank Confirmation",
  ],
};

interface UploadedDocItem {
  id: string;
  label: string;
  fileName: string;
  sizeLabel: string;
}

const DEFAULT_VALUES: ApplicationWizardValues = {
  applicationType: "Student Dossier",
  title: "",
  assignSubVendorId: "",
  b2bScopeSummary: "",
  studentFullName: "",
  dateOfBirth: "",
  gender: "Female",
  nationality: "",
  fatherName: "",
  motherName: "",
  studentPhone: "",
  studentEmail: "",
  studentAddress: "",
  passportOrIdNumber: "",
  studentReferenceId: "",
  institutionOrProgram: "",
  academicYear: "2026 / 2027",
  previousQualification: "",
  marksheetScoreSummary: "",
  legalEntityName: "Nordic Precision Logistics AB",
  registrationNumber: "SE-559102-8841",
  incorporationDate: "2019-03-21",
  country: "Sweden",
  companyAddress: "Sveavagen 44, 111 34 Stockholm, Sweden",
  website: "https://nordicprecision.io",
  contactName: "Marcus Thorne",
  contactEmail: "m.thorne@nordicprecision.io",
  contactPhone: "+46 8 501 240 00",
  authorizedSignatory: "Marcus Thorne",
  businessType: "Limited Liability Company",
  annualTurnover: "€5M – €12M",
  partnerName: "",
  tradeLicenseNumber: "",
  partnerCountry: "",
  partnerContactName: "",
  partnerContactEmail: "",
  partnerContactPhone: "",
  operatingRegion: "Europe",
  partnershipTier: "Tier-1 Partner",
  serviceScope: "",
  bankName: "Skandinaviska Enskilda Banken (SEB)",
  accountHolderName: "Nordic Precision Logistics AB",
  accountOrIban: "SE45 5000 0000 0583 9825 4821",
  swiftCode: "ESSESESS",
  taxOrVatId: "SE559102884101",
  payoutCurrency: "EUR",
};

const STEP1_FIELDS: Array<keyof ApplicationWizardValues> = [
  "applicationType",
  "title",
  "studentFullName",
  "dateOfBirth",
  "nationality",
  "fatherName",
  "motherName",
  "studentPhone",
  "studentEmail",
  "studentAddress",
  "passportOrIdNumber",
  "institutionOrProgram",
  "previousQualification",
  "marksheetScoreSummary",
  "legalEntityName",
  "registrationNumber",
  "country",
  "companyAddress",
  "contactName",
  "contactEmail",
  "contactPhone",
  "businessType",
  "partnerName",
  "tradeLicenseNumber",
  "partnerCountry",
  "partnerContactName",
  "partnerContactEmail",
  "operatingRegion",
  "serviceScope",
];

const STEP2_FIELDS: Array<keyof ApplicationWizardValues> = [
  "bankName",
  "accountHolderName",
  "accountOrIban",
  "swiftCode",
  "taxOrVatId",
  "payoutCurrency",
];

export function VendorApplicationForm({
  actorRole = "vendor",
}: {
  actorRole?: "vendor" | "sub_vendor";
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocItem[]>([]);
  const [customDocLabel, setCustomDocLabel] = useState("");
  const [docError, setDocError] = useState<string | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>("Auto-saved");
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<PreviewableDocument | null>(null);

  const subVendors = MOCK_SUB_VENDORS.filter(
    (s) => s.parentVendorId === "vnd-001"
  );

  const dashboardHref =
    actorRole === "sub_vendor" ? "/sub-vendor/dashboard" : "/vendor/dashboard";
  const listHref =
    actorRole === "sub_vendor"
      ? "/sub-vendor/assigned-applications"
      : "/vendor/applications";

  const {
    register,
    trigger,
    watch,
    setValue,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationWizardSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        values?: Partial<ApplicationWizardValues>;
        docs?: UploadedDocItem[];
        step?: number;
      };
      if (parsed.values) reset({ ...DEFAULT_VALUES, ...parsed.values });
      if (Array.isArray(parsed.docs)) setUploadedDocs(parsed.docs);
      if (parsed.step && parsed.step >= 1 && parsed.step <= 3) {
        setCurrentStep(parsed.step);
      }
    } catch {
      // Ignore
    }
  }, [reset]);

  useEffect(() => {
    if (submittedAppId) return;
    const subscription = watch((nextValues) => {
      try {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            values: nextValues,
            docs: uploadedDocs,
            step: currentStep,
          })
        );
        const timeStr = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastSavedLabel(`Saved ${timeStr}`);
      } catch {
        // Ignore
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, uploadedDocs, currentStep, submittedAppId]);

  const values = getValues();

  async function handleContinue() {
    if (currentStep === 1) {
      const ok = await trigger(STEP1_FIELDS);
      if (!ok) return;
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const ok = await trigger(STEP2_FIELDS);
      if (!ok) return;
      if (uploadedDocs.length === 0) {
        setDocError("Upload at least one supporting document.");
        return;
      }
      setDocError(null);
      setCurrentStep(3);
    }
  }

  function handleMultiFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const added: UploadedDocItem[] = Array.from(files).map((file, idx) => {
      const sizeKb = Math.max(12, Math.round(file.size / 1024));
      const sizeLabel =
        sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
      const defaultLabel =
        customDocLabel.trim() ||
        file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      return {
        id: `up-${Date.now()}-${idx}`,
        label: defaultLabel,
        fileName: file.name,
        sizeLabel,
      };
    });

    setUploadedDocs((prev) => [...prev, ...added]);
    setCustomDocLabel("");
    setDocError(null);
    event.target.value = "";
  }

  function addSuggestedDoc(label: string) {
    const safeName = `${label.replace(/[^a-zA-Z0-9]+/g, "_")}.pdf`;
    setUploadedDocs((prev) => [
      ...prev,
      {
        id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        fileName: safeName,
        sizeLabel: "1.2 MB",
      },
    ]);
    setDocError(null);
  }

  function updateDocLabel(id: string, nextLabel: string) {
    setUploadedDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, label: nextLabel } : d))
    );
  }

  function removeDoc(id: string) {
    setUploadedDocs((prev) => prev.filter((d) => d.id !== id));
  }

  function handleResetDraft() {
    reset(DEFAULT_VALUES);
    setUploadedDocs([]);
    setCustomDocLabel("");
    setDocError(null);
    setCurrentStep(1);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  async function handleFinalSubmit() {
    const ok = await trigger();
    if (!ok || uploadedDocs.length === 0) {
      setDocError("Complete required details and attach at least one document.");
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
        <PageHeader title="Submitted" />
        <div className="crm-card max-w-lg rounded-2xl p-8 text-center space-y-5">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#DDF3E3] text-[#237A43]">
            <CheckCircle2 className="size-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-[#171717] font-mono">
              {submittedAppId}
            </h2>
            <p className="text-xs text-[#777777]">
              Stored with all details &amp; {uploadedDocs.length} documents · Sent to
              Verification Team &amp; Master Admin
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              render={<Link href={dashboardHref} />}
              className="h-9 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white"
            >
              Dashboard
            </Button>
            <Button
              variant="outline"
              render={<Link href={listHref} />}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white px-4 text-xs font-medium"
            >
              My Applications
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Create Application"
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E6] bg-white px-3 py-1 text-[11px] font-medium text-[#555553]">
              <Check className="size-3 text-[#237A43]" />
              {lastSavedLabel}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={handleResetDraft}
              className="h-8 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
            >
              <RotateCcw className="mr-1.5 size-3.5" />
              Reset
            </Button>
          </div>
        }
      />

      {/* 3-Step Bar */}
      <div className="crm-card max-w-4xl rounded-2xl p-3.5">
        <div className="flex items-center justify-between gap-2">
          {WIZARD_STEPS.map((step, index) => {
            const isDone = step.id < currentStep;
            const isActive = step.id === currentStep;
            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (step.id <= currentStep) setCurrentStep(step.id);
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2 py-1 text-left shrink-0",
                    step.id <= currentStep ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                      isDone && "bg-[#DDF3E3] text-[#237A43]",
                      isActive && "bg-[#171717] text-white",
                      !isDone && !isActive && "bg-[#EFEFED] text-[#777777]"
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : step.id}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold whitespace-nowrap",
                      isActive ? "text-[#171717]" : "text-[#777777]"
                    )}
                  >
                    {step.title}
                  </span>
                </button>
                {index < WIZARD_STEPS.length - 1 && (
                  <div
                    className={cn(
                      "h-px flex-1 min-w-3",
                      step.id < currentStep ? "bg-[#237A43]" : "bg-[#E8E8E6]"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Form Card */}
      <div className="crm-card max-w-4xl rounded-2xl p-5 sm:p-6 space-y-5">
        {/* STEP 1: Type & Full Details */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {APPLICATION_TYPES.map((item) => {
                const Icon = item.icon;
                const active = values.applicationType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      setValue("applicationType", item.type, {
                        shouldValidate: true,
                      });
                    }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer",
                      active
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="title" className="text-xs font-medium">
                  Application Title *
                </Label>
                <Input
                  id="title"
                  placeholder={
                    values.applicationType === "Student Dossier"
                      ? "e.g. MSc Data Systems — Aarav Deshmukh"
                      : values.applicationType === "Company Registration"
                        ? "e.g. 2027 Partner Company Registration"
                        : "e.g. Regional Partner Onboarding"
                  }
                  className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-xs text-[#B42318]">{errors.title.message}</p>
                )}
              </div>

              {/* STUDENT DOSSIER — Full Student, Family, Academic & Marksheet Fields (NO Company Name!) */}
              {values.applicationType === "Student Dossier" && (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="studentFullName" className="text-xs font-medium">
                      Student Full Name *
                    </Label>
                    <Input
                      id="studentFullName"
                      placeholder="Full legal name"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("studentFullName")}
                    />
                    {errors.studentFullName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.studentFullName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="dateOfBirth" className="text-xs font-medium">
                      Date of Birth *
                    </Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("dateOfBirth")}
                    />
                    {errors.dateOfBirth && (
                      <p className="text-xs text-[#B42318]">
                        {errors.dateOfBirth.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="fatherName" className="text-xs font-medium">
                      Father&apos;s Name *
                    </Label>
                    <Input
                      id="fatherName"
                      placeholder="Father's full name"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("fatherName")}
                    />
                    {errors.fatherName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.fatherName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="motherName" className="text-xs font-medium">
                      Mother&apos;s Name *
                    </Label>
                    <Input
                      id="motherName"
                      placeholder="Mother's full name"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("motherName")}
                    />
                    {errors.motherName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.motherName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="gender" className="text-xs font-medium">
                      Gender
                    </Label>
                    <select
                      id="gender"
                      className="h-9 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                      {...register("gender")}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="nationality" className="text-xs font-medium">
                      Nationality *
                    </Label>
                    <Input
                      id="nationality"
                      placeholder="e.g. India"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("nationality")}
                    />
                    {errors.nationality && (
                      <p className="text-xs text-[#B42318]">
                        {errors.nationality.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="studentPhone" className="text-xs font-medium">
                      Phone Number *
                    </Label>
                    <Input
                      id="studentPhone"
                      placeholder="+91 98204 11840"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("studentPhone")}
                    />
                    {errors.studentPhone && (
                      <p className="text-xs text-[#B42318]">
                        {errors.studentPhone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="studentEmail" className="text-xs font-medium">
                      Email Address *
                    </Label>
                    <Input
                      id="studentEmail"
                      type="email"
                      placeholder="student@email.com"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("studentEmail")}
                    />
                    {errors.studentEmail && (
                      <p className="text-xs text-[#B42318]">
                        {errors.studentEmail.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="passportOrIdNumber"
                      className="text-xs font-medium"
                    >
                      Passport / National ID No. *
                    </Label>
                    <Input
                      id="passportOrIdNumber"
                      placeholder="Passport or ID number"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                      {...register("passportOrIdNumber")}
                    />
                    {errors.passportOrIdNumber && (
                      <p className="text-xs text-[#B42318]">
                        {errors.passportOrIdNumber.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="studentReferenceId"
                      className="text-xs font-medium"
                    >
                      Student / Roll ID (Optional)
                    </Label>
                    <Input
                      id="studentReferenceId"
                      placeholder="STU-2026-1402"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                      {...register("studentReferenceId")}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="studentAddress" className="text-xs font-medium">
                      Permanent Address *
                    </Label>
                    <Input
                      id="studentAddress"
                      placeholder="Street, City, State, Postal Code, Country"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("studentAddress")}
                    />
                    {errors.studentAddress && (
                      <p className="text-xs text-[#B42318]">
                        {errors.studentAddress.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="institutionOrProgram"
                      className="text-xs font-medium"
                    >
                      University / Program *
                    </Label>
                    <Input
                      id="institutionOrProgram"
                      placeholder="e.g. KTH — MSc Data Systems"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("institutionOrProgram")}
                    />
                    {errors.institutionOrProgram && (
                      <p className="text-xs text-[#B42318]">
                        {errors.institutionOrProgram.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="academicYear" className="text-xs font-medium">
                      Academic Year / Intake
                    </Label>
                    <Input
                      id="academicYear"
                      placeholder="2026 / 2027"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("academicYear")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="previousQualification"
                      className="text-xs font-medium"
                    >
                      Previous Qualification *
                    </Label>
                    <Input
                      id="previousQualification"
                      placeholder="e.g. B.Tech Computer Engineering (2025)"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("previousQualification")}
                    />
                    {errors.previousQualification && (
                      <p className="text-xs text-[#B42318]">
                        {errors.previousQualification.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="marksheetScoreSummary"
                      className="text-xs font-medium"
                    >
                      Marksheet Score / GPA *
                    </Label>
                    <Input
                      id="marksheetScoreSummary"
                      placeholder="e.g. 10th 93% · 12th 91% · CGPA 8.9/10"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("marksheetScoreSummary")}
                    />
                    {errors.marksheetScoreSummary && (
                      <p className="text-xs text-[#B42318]">
                        {errors.marksheetScoreSummary.message}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* COMPANY REGISTRATION — Full Company Fields */}
              {values.applicationType === "Company Registration" && (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="legalEntityName" className="text-xs font-medium">
                      Legal Company Name *
                    </Label>
                    <Input
                      id="legalEntityName"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("legalEntityName")}
                    />
                    {errors.legalEntityName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.legalEntityName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="registrationNumber" className="text-xs font-medium">
                      Registration / Tax ID *
                    </Label>
                    <Input
                      id="registrationNumber"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                      {...register("registrationNumber")}
                    />
                    {errors.registrationNumber && (
                      <p className="text-xs text-[#B42318]">
                        {errors.registrationNumber.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="businessType" className="text-xs font-medium">
                      Business Type *
                    </Label>
                    <Input
                      id="businessType"
                      placeholder="e.g. Private Limited / LLC"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("businessType")}
                    />
                    {errors.businessType && (
                      <p className="text-xs text-[#B42318]">
                        {errors.businessType.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="incorporationDate" className="text-xs font-medium">
                      Incorporation Date
                    </Label>
                    <Input
                      id="incorporationDate"
                      type="date"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("incorporationDate")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="country" className="text-xs font-medium">
                      Country *
                    </Label>
                    <Input
                      id="country"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("country")}
                    />
                    {errors.country && (
                      <p className="text-xs text-[#B42318]">{errors.country.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="annualTurnover" className="text-xs font-medium">
                      Annual Turnover (Optional)
                    </Label>
                    <Input
                      id="annualTurnover"
                      placeholder="e.g. $5M – $10M"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("annualTurnover")}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="companyAddress" className="text-xs font-medium">
                      Registered Address *
                    </Label>
                    <Input
                      id="companyAddress"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("companyAddress")}
                    />
                    {errors.companyAddress && (
                      <p className="text-xs text-[#B42318]">
                        {errors.companyAddress.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="contactName" className="text-xs font-medium">
                      Primary Contact Name *
                    </Label>
                    <Input
                      id="contactName"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("contactName")}
                    />
                    {errors.contactName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.contactName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="contactEmail" className="text-xs font-medium">
                      Contact Email *
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("contactEmail")}
                    />
                    {errors.contactEmail && (
                      <p className="text-xs text-[#B42318]">
                        {errors.contactEmail.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="contactPhone" className="text-xs font-medium">
                      Contact Phone *
                    </Label>
                    <Input
                      id="contactPhone"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("contactPhone")}
                    />
                    {errors.contactPhone && (
                      <p className="text-xs text-[#B42318]">
                        {errors.contactPhone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="website" className="text-xs font-medium">
                      Website (Optional)
                    </Label>
                    <Input
                      id="website"
                      placeholder="https://..."
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("website")}
                    />
                  </div>
                </>
              )}

              {/* PARTNER CASE — Full Partner Fields */}
              {values.applicationType === "B2B Partner Case" && (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="partnerName" className="text-xs font-medium">
                      Partner Organization *
                    </Label>
                    <Input
                      id="partnerName"
                      placeholder="Partner legal name"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnerName")}
                    />
                    {errors.partnerName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.partnerName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="tradeLicenseNumber" className="text-xs font-medium">
                      Trade License No. *
                    </Label>
                    <Input
                      id="tradeLicenseNumber"
                      placeholder="License / Reg No."
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                      {...register("tradeLicenseNumber")}
                    />
                    {errors.tradeLicenseNumber && (
                      <p className="text-xs text-[#B42318]">
                        {errors.tradeLicenseNumber.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="partnerCountry" className="text-xs font-medium">
                      Country *
                    </Label>
                    <Input
                      id="partnerCountry"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnerCountry")}
                    />
                    {errors.partnerCountry && (
                      <p className="text-xs text-[#B42318]">
                        {errors.partnerCountry.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="operatingRegion" className="text-xs font-medium">
                      Operating Region *
                    </Label>
                    <Input
                      id="operatingRegion"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("operatingRegion")}
                    />
                    {errors.operatingRegion && (
                      <p className="text-xs text-[#B42318]">
                        {errors.operatingRegion.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="partnerContactName" className="text-xs font-medium">
                      Contact Name *
                    </Label>
                    <Input
                      id="partnerContactName"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnerContactName")}
                    />
                    {errors.partnerContactName && (
                      <p className="text-xs text-[#B42318]">
                        {errors.partnerContactName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="partnerContactEmail" className="text-xs font-medium">
                      Contact Email *
                    </Label>
                    <Input
                      id="partnerContactEmail"
                      type="email"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnerContactEmail")}
                    />
                    {errors.partnerContactEmail && (
                      <p className="text-xs text-[#B42318]">
                        {errors.partnerContactEmail.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="partnerContactPhone" className="text-xs font-medium">
                      Phone (Optional)
                    </Label>
                    <Input
                      id="partnerContactPhone"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnerContactPhone")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="partnershipTier" className="text-xs font-medium">
                      Partnership Tier
                    </Label>
                    <Input
                      id="partnershipTier"
                      className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                      {...register("partnershipTier")}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="serviceScope" className="text-xs font-medium">
                      Service Scope *
                    </Label>
                    <Textarea
                      id="serviceScope"
                      placeholder="Describe services..."
                      className="min-h-16 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-xs"
                      {...register("serviceScope")}
                    />
                    {errors.serviceScope && (
                      <p className="text-xs text-[#B42318]">
                        {errors.serviceScope.message}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Optional Sub-vendor Assignment (Vendor only) */}
              {actorRole === "vendor" && (
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="assignSubVendorId" className="text-xs font-medium">
                    Assign to Sub-vendor (Optional)
                  </Label>
                  <select
                    id="assignSubVendorId"
                    className="h-9 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                    {...register("assignSubVendorId")}
                  >
                    <option value="">None (Self)</option>
                    {subVendors.map((sub) => (
                      <option key={sub.id} value={sub.fullName}>
                        {sub.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="b2bScopeSummary" className="text-xs font-medium">
                  Additional Notes (Optional)
                </Label>
                <Textarea
                  id="b2bScopeSummary"
                  placeholder="Extra notes..."
                  className="min-h-14 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-xs"
                  {...register("b2bScopeSummary")}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Bank & Flexible Multiple Document Uploads */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                Bank &amp; Payout Details
              </p>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="bankName" className="text-xs font-medium">
                    Bank Name *
                  </Label>
                  <Input
                    id="bankName"
                    className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                    {...register("bankName")}
                  />
                  {errors.bankName && (
                    <p className="text-xs text-[#B42318]">{errors.bankName.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="accountHolderName" className="text-xs font-medium">
                    Account Holder Name *
                  </Label>
                  <Input
                    id="accountHolderName"
                    className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                    {...register("accountHolderName")}
                  />
                  {errors.accountHolderName && (
                    <p className="text-xs text-[#B42318]">
                      {errors.accountHolderName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="accountOrIban" className="text-xs font-medium">
                    Account / IBAN *
                  </Label>
                  <Input
                    id="accountOrIban"
                    className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                    {...register("accountOrIban")}
                  />
                  {errors.accountOrIban && (
                    <p className="text-xs text-[#B42318]">
                      {errors.accountOrIban.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="swiftCode" className="text-xs font-medium">
                    SWIFT / BIC *
                  </Label>
                  <Input
                    id="swiftCode"
                    className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                    {...register("swiftCode")}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="taxOrVatId" className="text-xs font-medium">
                    Tax / VAT ID *
                  </Label>
                  <Input
                    id="taxOrVatId"
                    className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] font-mono text-xs"
                    {...register("taxOrVatId")}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="payoutCurrency" className="text-xs font-medium">
                    Currency *
                  </Label>
                  <select
                    id="payoutCurrency"
                    className="h-9 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
                    {...register("payoutCurrency")}
                  >
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                    <option value="GBP">GBP</option>
                    <option value="SEK">SEK</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Flexible Multi-Document Uploader */}
            <div className="border-t border-[#E8E8E6] pt-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                  Documents ({uploadedDocs.length} attached)
                </p>
                <span className="text-[11px] text-[#777777]">
                  Upload as many files as needed
                </span>
              </div>

              {docError && (
                <div className="flex items-center gap-2 rounded-xl border border-[#F4C2C2] bg-[#FCE8E8] px-3 py-2 text-xs text-[#B42318]">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{docError}</span>
                </div>
              )}

              {/* Custom Document Label + Multi-file Drop/Choose Bar */}
              <div className="flex flex-col gap-2.5 rounded-xl border border-dashed border-[#D6D6D2] bg-[#FAFAF8] p-3.5 sm:flex-row sm:items-center">
                <Input
                  value={customDocLabel}
                  onChange={(e) => setCustomDocLabel(e.target.value)}
                  placeholder="Document name (e.g. 12th Marksheet, ID Card)..."
                  className="h-9 flex-1 rounded-xl border-[#E8E8E6] bg-white text-xs"
                />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white hover:bg-[#2B2B2B]">
                  <Upload className="size-3.5" />
                  Upload File(s)
                  <input
                    type="file"
                    multiple
                    className="sr-only"
                    onChange={handleMultiFileUpload}
                  />
                </label>
              </div>

              {/* Quick Suggested Document Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#777777] mr-1">
                  Quick add:
                </span>
                {QUICK_DOC_SUGGESTIONS[values.applicationType].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => addSuggestedDoc(label)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E8E8E6] bg-white px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:bg-[#F4F4F2] cursor-pointer"
                  >
                    <Plus className="size-3" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Uploaded Document List (Editable labels, Preview, Delete) */}
              {uploadedDocs.length > 0 && (
                <div className="space-y-2">
                  {uploadedDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col gap-2 rounded-xl border border-[#E8E8E6] bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-1 items-center gap-2.5 min-w-0">
                        <FileText className="size-4 shrink-0 text-[#315FB8]" />
                        <Input
                          value={doc.label}
                          onChange={(e) => updateDocLabel(doc.id, e.target.value)}
                          aria-label="Document label"
                          className="h-8 max-w-xs rounded-lg border-[#E8E8E6] bg-[#FAFAFA] text-xs font-semibold"
                        />
                        <span className="hidden sm:inline truncate font-mono text-[11px] text-[#777777]">
                          {doc.fileName} ({doc.sizeLabel})
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setPreviewDoc({
                              label: doc.label,
                              fileName: doc.fileName,
                              version: 1,
                              fileSizeLabel: doc.sizeLabel,
                              previewSummary: `Attached file "${doc.fileName}" stored under "${doc.label}".`,
                            })
                          }
                          className="h-8 rounded-lg border-[#E8E8E6] bg-white px-2.5 text-[11px] cursor-pointer"
                        >
                          <Eye className="mr-1 size-3" />
                          View
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Delete ${doc.label}`}
                          onClick={() => removeDoc(doc.id)}
                          className="text-[#B42318] hover:bg-[#FCE8E8] cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">Details</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#315FB8] cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="font-medium text-[#171717]">
                  {values.applicationType}
                </p>
                <p className="truncate text-[#555553]">{values.title}</p>
                {values.applicationType === "Student Dossier" && (
                  <p className="truncate text-[#237A43] font-medium">
                    {values.studentFullName} · {values.marksheetScoreSummary}
                  </p>
                )}
                {values.applicationType === "Company Registration" && (
                  <p className="truncate text-[#555553]">
                    {values.legalEntityName}
                  </p>
                )}
                {values.applicationType === "B2B Partner Case" && (
                  <p className="truncate text-[#555553]">{values.partnerName}</p>
                )}
              </div>

              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">Bank</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#315FB8] cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="truncate font-medium text-[#171717]">
                  {values.bankName}
                </p>
                <p className="truncate font-mono text-[11px] text-[#777777]">
                  {values.accountOrIban}
                </p>
                <p className="text-[11px] text-[#777777]">
                  {values.payoutCurrency} · {values.swiftCode}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">Documents</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#315FB8] cursor-pointer"
                  >
                    <Pencil className="size-3" /> Edit
                  </button>
                </div>
                <p className="font-medium text-[#171717]">
                  {uploadedDocs.length} attached
                </p>
                {uploadedDocs.map((doc) => (
                  <p key={doc.id} className="truncate text-[11px] text-[#777777]">
                    • {doc.label}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-4">
          {currentStep > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDocError(null);
                setCurrentStep((prev) => prev - 1);
              }}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white px-4 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="mr-1.5 size-3.5" />
              Back
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              render={<Link href={dashboardHref} />}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white px-4 text-xs font-medium"
            >
              Cancel
            </Button>
          )}

          {currentStep < 3 ? (
            <Button
              type="button"
              onClick={handleContinue}
              className="h-9 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              Continue
              <ArrowRight className="ml-1.5 size-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={uploadedDocs.length === 0}
              onClick={handleFinalSubmit}
              className="h-9 rounded-xl bg-[#171717] px-5 text-xs font-medium text-white hover:bg-[#2B2B2B] disabled:opacity-45 cursor-pointer"
            >
              <Send className="mr-1.5 size-3.5" />
              Submit Application
            </Button>
          )}
        </div>
      </div>

      <DocumentViewerDialog
        doc={previewDoc}
        open={previewDoc !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewDoc(null);
        }}
      />
    </div>
  );
}
