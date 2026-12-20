"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  FileCheck,
  FolderOpen,
  GraduationCap,
  Paperclip,
  Save,
  Send,
  Sparkles,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface SlotFileMap {
  [slotKey: string]:
    | { fileName: string; sizeLabel: string; previewUrl?: string }
    | undefined;
}

const SUPPORTING_DOC_SLOTS = [
  {
    key: "photo",
    label: "PASSPORT SIZE PHOTOGRAPH",
    hint: "Color photograph with white background.",
  },
  {
    key: "english",
    label: "ENGLISH LANGUAGE CERTIFICATE",
    hint: "IELTS, TOEFL, PTE, Duolingo or equivalent.",
  },
  {
    key: "work",
    label: "WORK EXPERIENCE CERTIFICATES",
    hint: "Prior internship letters or CV / resume.",
  },
  {
    key: "additionalAcademic",
    label: "ADDITIONAL ACADEMIC CERTIFICATES (OPTIONAL)",
    hint: "Other diploma or higher secondary certificates.",
  },
  {
    key: "otherMarksheets",
    label: "OTHER MARK SHEETS / GRADE CARDS (OPTIONAL)",
    hint: "Previous school or college marksheets.",
  },
] as const;

export function VendorNewApplicationPortal() {
  const router = useRouter();
  const { addApplication } = useVendorPortal();

  // 1. Personal Details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("Male");
  const [nationality, setNationality] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [primaryContactNo, setPrimaryContactNo] = useState("");
  const [secondaryContactNo, setSecondaryContactNo] = useState("");
  const [permanentAddress, setPermanentAddress] = useState("");

  // 2. Academic Background
  const [highestQualification, setHighestQualification] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [fieldMajor, setFieldMajor] = useState("");
  const [yearOfPassing, setYearOfPassing] = useState("");
  const [marksScore, setMarksScore] = useState("");
  const [englishTestType, setEnglishTestType] = useState<
    "IELTS" | "TOEFL" | "PTE" | "Duolingo" | "MOI" | "Not Taken Yet" | ""
  >("");
  const [englishTestScore, setEnglishTestScore] = useState("");
  const [ieltsVariant, setIeltsVariant] = useState<
    "Academic" | "UKVI" | "General Training"
  >("Academic");
  const [ieltsOverall, setIeltsOverall] = useState("");
  const [ieltsListening, setIeltsListening] = useState("");
  const [ieltsReading, setIeltsReading] = useState("");
  const [ieltsWriting, setIeltsWriting] = useState("");
  const [ieltsSpeaking, setIeltsSpeaking] = useState("");
  const [ieltsTrfNumber, setIeltsTrfNumber] = useState("");
  const [ieltsTestDate, setIeltsTestDate] = useState("");
  const [academicNotes, setAcademicNotes] = useState("");

  // 3. Application Preferences
  const [universityId, setUniversityId] = useState("");
  const [studyLevel, setStudyLevel] = useState("");
  const [catalogCourse, setCatalogCourse] = useState("");
  const [customCourseTitle, setCustomCourseTitle] = useState("");
  const [targetIntake, setTargetIntake] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [referenceLink, setReferenceLink] = useState("");

  // 4. Document Management
  const [slotFiles, setSlotFiles] = useState<SlotFileMap>({});
  const [extraSupportingDocs, setExtraSupportingDocs] = useState<
    Array<{ id: string; fileName: string; sizeLabel: string; previewUrl?: string }>
  >([]);

  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Read optional pre-fill query params safely on client
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const uni = params.get("universityId") ?? params.get("uni");
    const level = params.get("level");
    const course = params.get("course");
    const intake = params.get("intake");
    if (uni) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUniversityId(uni);
      if (level) setStudyLevel(level);
      if (course) {
        setCatalogCourse(course);
        setCustomCourseTitle(course);
      }
      if (intake) setTargetIntake(intake);
    }
  }, []);

  const selectedUniversity = PARTNER_UNIVERSITIES.find(
    (u) => u.id === universityId
  );
  const availableLevels = selectedUniversity?.levels ?? [];
  const availableCourses =
    selectedUniversity && studyLevel
      ? selectedUniversity.coursesByLevel[studyLevel] ?? []
      : [];
  const availableIntakes = selectedUniversity?.intakes ?? [];

  function handleUniversityChange(nextId: string) {
    setUniversityId(nextId);
    setStudyLevel("");
    setCatalogCourse("");
    setTargetIntake("");
  }

  function handlePassportAiScan(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);
    setFirstName("Rohan");
    setLastName("Verma");
    setPassportNumber("P8492014");
    setDateOfBirth("2002-08-14");
    setGender("Male");
    setNationality("India");
    setPermanentAddress("14 Indiranagar, Bengaluru, Karnataka, India");
    setSlotFiles((prev) => ({
      ...prev,
      passport: { fileName: file.name, sizeLabel: `${sizeMb} MB`, previewUrl },
    }));
    setAiMessage(
      `Extracted details from ${file.name} and auto-attached to Passport Copy.`
    );
    e.target.value = "";
  }

  function handleSlotFileChange(
    slotKey: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(12, Math.round(file.size / 1024))} KB`;
    setSlotFiles((prev) => ({
      ...prev,
      [slotKey]: { fileName: file.name, sizeLabel, previewUrl },
    }));
    e.target.value = "";
  }

  function handleExtraMultiUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const additions = files.map((file, idx) => ({
      id: `extra-${Date.now()}-${idx}`,
      fileName: file.name,
      previewUrl: URL.createObjectURL(file),
      sizeLabel:
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(15, Math.round(file.size / 1024))} KB`,
    }));
    setExtraSupportingDocs((prev) => [...prev, ...additions]);
    e.target.value = "";
  }

  function collectDocuments() {
    const list: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      previewUrl?: string;
    }> = [];

    if (slotFiles.passport) {
      list.push({
        slotKey: "passport",
        label: "Passport Copy (First & Address Pages)",
        ...slotFiles.passport,
      });
    }
    if (slotFiles.aadhaar) {
      list.push({
        slotKey: "aadhaar",
        label: "Aadhaar Card (Government ID)",
        ...slotFiles.aadhaar,
      });
    }
    for (const slot of SUPPORTING_DOC_SLOTS) {
      const uploaded = slotFiles[slot.key];
      if (uploaded) {
        list.push({ slotKey: slot.key, label: slot.label, ...uploaded });
      }
    }
    for (const extra of extraSupportingDocs) {
      list.push({
        slotKey: "other",
        label: "Other Supporting Document",
        fileName: extra.fileName,
        sizeLabel: extra.sizeLabel,
        previewUrl: extra.previewUrl,
      });
    }
    return list;
  }

  function handleSave(mode: "Draft" | "Submit") {
    setFormError(null);

    if (mode === "Submit") {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !passportNumber.trim() ||
        !nationality.trim() ||
        !studentEmail.trim() ||
        !primaryContactNo.trim()
      ) {
        setFormError(
          "Please fill all required Personal Details fields marked with *."
        );
        return;
      }
      if (
        !highestQualification.trim() ||
        !institutionName.trim() ||
        !fieldMajor.trim() ||
        !yearOfPassing.trim() ||
        !marksScore.trim()
      ) {
        setFormError(
          "Please fill all required Academic Background fields marked with *."
        );
        return;
      }
      if (!selectedUniversity || !studyLevel || !targetIntake) {
        setFormError(
          "Please select Partner University, Study Level, Course, and Target Intake."
        );
        return;
      }
      if (!slotFiles.passport) {
        setFormError("Passport Copy (First & Address Pages) is required to submit.");
        return;
      }
      if (englishTestType === "IELTS") {
        if (
          !ieltsOverall.trim() ||
          !ieltsListening.trim() ||
          !ieltsReading.trim() ||
          !ieltsWriting.trim() ||
          !ieltsSpeaking.trim()
        ) {
          setFormError(
            "Please enter IELTS Overall, Listening, Reading, Writing, and Speaking band scores."
          );
          return;
        }
        if (!slotFiles.english) {
          setFormError(
            "IELTS TRF Certificate is required when IELTS is selected."
          );
          return;
        }
      }
    }

    const programFinal =
      customCourseTitle.trim() || catalogCourse || "General Degree Program";

    const computedEnglishSummary =
      englishTestType === "IELTS"
        ? `IELTS ${ieltsOverall || "—"}`
        : englishTestType
          ? `${englishTestType}${englishTestScore.trim() ? ` ${englishTestScore.trim()}` : ""}`
          : englishTestScore.trim() || undefined;

    addApplication({
      status: mode === "Draft" ? "Draft" : "Pending Verification",
      firstName: firstName.trim() || "Draft Student",
      lastName: lastName.trim() || "Entry",
      passportNumber: passportNumber.trim() || "PENDING",
      dateOfBirth: dateOfBirth || "—",
      gender,
      nationality: nationality || "—",
      studentEmail: studentEmail.trim() || "—",
      primaryContactNo: primaryContactNo.trim() || "—",
      secondaryContactNo: secondaryContactNo.trim() || undefined,
      permanentAddress: permanentAddress.trim() || "—",
      highestQualification: highestQualification.trim() || "—",
      institutionName: institutionName.trim() || "—",
      fieldMajor: fieldMajor.trim() || "—",
      yearOfPassing: yearOfPassing.trim() || "—",
      marksScore: marksScore.trim() || "—",
      englishTestType: englishTestType || undefined,
      englishTestScore: computedEnglishSummary,
      ieltsDetails:
        englishTestType === "IELTS"
          ? {
              testVariant: ieltsVariant,
              overallBand: ieltsOverall.trim(),
              listening: ieltsListening.trim(),
              reading: ieltsReading.trim(),
              writing: ieltsWriting.trim(),
              speaking: ieltsSpeaking.trim(),
              trfNumber: ieltsTrfNumber.trim() || undefined,
              testDate: ieltsTestDate || undefined,
            }
          : undefined,
      academicNotes: academicNotes.trim() || undefined,
      universityId: selectedUniversity?.id ?? "uni-tue",
      universityName:
        selectedUniversity?.name ?? "Technical University of Munich (TUM)",
      destinationCountry: selectedUniversity?.country ?? "Germany",
      studyLevel: studyLevel || "Bachelor's Degree",
      programName: programFinal,
      targetIntake: targetIntake || "Autumn 2026",
      specialRequests: specialRequests.trim() || undefined,
      referenceLink: referenceLink.trim() || undefined,
      documents: collectDocuments(),
    });

    router.push("/vendor/applications");
  }

  return (
    <div className="space-y-5 pb-10">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-14 z-20 rounded-xl border border-[#CBD5E1] bg-white/95 backdrop-blur-sm px-5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/vendor/applications"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="size-3.5" />
            Back
          </Link>
          <div>
            <h1 className="text-sm font-bold text-[#0F172A]">
              New Student Application
            </h1>
            <p className="text-[11px] text-[#475569]">
              Complete student dossier &amp; document submission
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave("Draft")}
            className="inline-flex h-8 items-center rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Save className="mr-1.5 size-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSave("Submit")}
            className="inline-flex h-8 items-center rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] shadow-xs cursor-pointer"
          >
            <Send className="mr-1.5 size-3.5" />
            Submit Application
          </button>
        </div>
      </div>

      {formError && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]">
          {formError}
        </div>
      )}

      {/* AI Auto-Fill from Passport Card */}
      <section className="rounded-xl border border-[#BFDBFE] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#BFDBFE] bg-[#EFF6FF] px-5 py-2.5 text-[#1E3A8A]">
          <span className="inline-flex items-center gap-2 text-xs font-semibold">
            <Sparkles className="size-3.5 text-[#2563EB]" />
            AI Auto-Fill from Passport
          </span>
          <span className="rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#1D4ED8]">
            GEMINI FLASH AI
          </span>
        </div>

        <div className="p-4">
          <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-center cursor-pointer hover:bg-[#EFF6FF]/40 hover:border-[#93C5FD] transition-colors">
            <div className="flex size-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
              <Upload className="size-4" />
            </div>
            <p className="mt-2 text-xs font-medium text-[#0F172A]">
              Drop student passport here, or{" "}
              <span className="text-[#2563EB] underline">browse document</span>
            </p>
            <p className="mt-1 text-[11px] text-[#475569]">
              Supports Multi-page PDF or Photo (JPG, PNG, WEBP) • Max 15MB
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              Reads Name, Passport Number, Date of Birth, Gender, Nationality &amp; Address (if present)
            </p>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handlePassportAiScan}
              className="sr-only"
            />
          </label>
          {aiMessage && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
              <CheckCircle2 className="size-3.5" />
              {aiMessage}
            </p>
          )}
        </div>
      </section>

      {/* 1. Personal Details */}
      <section className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <User className="size-3.5 text-[#2563EB]" />
            1. Personal Details
          </span>
          <span className="text-[11px] text-[#475569]">
            Student Identification &amp; Contact
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              FIRST NAME *
            </label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Alexander"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              LAST NAME *
            </label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Hoxha"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              PASSPORT NUMBER *
            </label>
            <Input
              value={passportNumber}
              onChange={(e) => setPassportNumber(e.target.value)}
              placeholder="e.g. P12345678"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              DATE OF BIRTH
            </label>
            <Input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              GENDER
            </label>
            <select
              aria-label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111]"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              NATIONALITY *
            </label>
            <select
              aria-label="Nationality"
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111]"
            >
              <option value="">— Select Country —</option>
              <option value="India">India</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Germany">Germany</option>
              <option value="Sweden">Sweden</option>
              <option value="United States">United States</option>
              <option value="Poland">Poland</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              STUDENT EMAIL *
            </label>
            <Input
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              placeholder="student@example.com"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              PRIMARY CONTACT NO *
            </label>
            <Input
              value={primaryContactNo}
              onChange={(e) => setPrimaryContactNo(e.target.value)}
              placeholder="+91 98000 00000"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              SECONDARY CONTACT NO (OPTIONAL)
            </label>
            <Input
              value={secondaryContactNo}
              onChange={(e) => setSecondaryContactNo(e.target.value)}
              placeholder="Guardian / alternate phone"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>

          <div className="space-y-1 sm:col-span-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              PERMANENT / RESIDENTIAL ADDRESS
            </label>
            <Input
              value={permanentAddress}
              onChange={(e) => setPermanentAddress(e.target.value)}
              placeholder="Street address, city, state/province, postal code, country"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
        </div>
      </section>

      {/* 2. Academic Background & Qualifications */}
      <section className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <GraduationCap className="size-3.5 text-[#2563EB]" />
            2. Academic Background &amp; Qualifications
          </span>
          <span className="text-[11px] text-[#475569]">
            Prior education history and English proficiency
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              HIGHEST QUALIFICATION *
            </label>
            <Input
              value={highestQualification}
              onChange={(e) => setHighestQualification(e.target.value)}
              placeholder="e.g. High School Diploma, Bachelor of Science"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              INSTITUTION / UNIVERSITY NAME *
            </label>
            <Input
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="e.g. National Institute of Technology"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              FIELD / STREAM / MAJOR *
            </label>
            <Input
              value={fieldMajor}
              onChange={(e) => setFieldMajor(e.target.value)}
              placeholder="e.g. Science & Mathematics, Commerce"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              YEAR OF PASSING *
            </label>
            <Input
              value={yearOfPassing}
              onChange={(e) => setYearOfPassing(e.target.value)}
              placeholder="e.g. 2025"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              MARKS / PERCENTAGE / CGPA *
            </label>
            <Input
              value={marksScore}
              onChange={(e) => setMarksScore(e.target.value)}
              placeholder="e.g. 82.5% or 3.6/4.0 CGPA"
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              ENGLISH PROFICIENCY TEST
            </label>
            <select
              aria-label="English proficiency test"
              value={englishTestType}
              onChange={(e) =>
                setEnglishTestType(
                  e.target.value as typeof englishTestType
                )
              }
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111]"
            >
              <option value="">— Select Test —</option>
              <option value="IELTS">IELTS (Academic / UKVI / General)</option>
              <option value="TOEFL">TOEFL iBT</option>
              <option value="PTE">PTE Academic</option>
              <option value="Duolingo">Duolingo English Test (DET)</option>
              <option value="MOI">MOI (Medium of Instruction)</option>
              <option value="Not Taken Yet">Booked / Not Taken Yet</option>
            </select>
          </div>

          {englishTestType &&
            englishTestType !== "IELTS" &&
            englishTestType !== "MOI" && (
              <div className="space-y-1 sm:col-span-3">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                  {englishTestType === "Not Taken Yet"
                    ? "EXPECTED TEST & BOOKED DATE"
                    : `${englishTestType} SCORE`}
                </label>
                <Input
                  value={englishTestScore}
                  onChange={(e) => setEnglishTestScore(e.target.value)}
                  placeholder={
                    englishTestType === "Not Taken Yet"
                      ? "e.g. IELTS booked for Jan 2027"
                      : "e.g. Overall score / breakdown"
                  }
                  className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
                />
              </div>
            )}

          {englishTestType === "IELTS" && (
            <div className="sm:col-span-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#BFDBFE]/80 pb-2">
                <span className="text-xs font-bold text-[#1E3A8A]">
                  IELTS Score Breakdown
                </span>
                <span className="text-[11px] text-[#3B82F6]">
                  Enter band scores (0.0 – 9.0) &amp; TRF details
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    IELTS TYPE
                  </label>
                  <select
                    aria-label="IELTS test type"
                    value={ieltsVariant}
                    onChange={(e) =>
                      setIeltsVariant(e.target.value as typeof ieltsVariant)
                    }
                    className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs text-[#111111]"
                  >
                    <option value="Academic">IELTS Academic</option>
                    <option value="UKVI">IELTS for UKVI</option>
                    <option value="General Training">General Training</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    OVERALL BAND *
                  </label>
                  <Input
                    value={ieltsOverall}
                    onChange={(e) => setIeltsOverall(e.target.value)}
                    placeholder="e.g. 7.0"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    TRF NUMBER
                  </label>
                  <Input
                    value={ieltsTrfNumber}
                    onChange={(e) => setIeltsTrfNumber(e.target.value)}
                    placeholder="e.g. 25IN123456AB"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    TEST DATE
                  </label>
                  <Input
                    type="date"
                    value={ieltsTestDate}
                    onChange={(e) => setIeltsTestDate(e.target.value)}
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    LISTENING *
                  </label>
                  <Input
                    value={ieltsListening}
                    onChange={(e) => setIeltsListening(e.target.value)}
                    placeholder="e.g. 7.5"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    READING *
                  </label>
                  <Input
                    value={ieltsReading}
                    onChange={(e) => setIeltsReading(e.target.value)}
                    placeholder="e.g. 7.0"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    WRITING *
                  </label>
                  <Input
                    value={ieltsWriting}
                    onChange={(e) => setIeltsWriting(e.target.value)}
                    placeholder="e.g. 6.5"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                    SPEAKING *
                  </label>
                  <Input
                    value={ieltsSpeaking}
                    onChange={(e) => setIeltsSpeaking(e.target.value)}
                    placeholder="e.g. 7.0"
                    className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1 sm:col-span-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              OTHER ACADEMIC NOTES / GAP YEAR / BACKLOG DETAILS
            </label>
            <Textarea
              value={academicNotes}
              onChange={(e) => setAcademicNotes(e.target.value)}
              placeholder="Mention any academic achievements, extracurriculars, or explanation of study gaps..."
              className="min-h-16 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
        </div>
      </section>

      {/* 3. Application Preferences */}
      <section className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <Building2 className="size-3.5 text-[#2563EB]" />
            3. Application Preferences
          </span>
          <span className="text-[11px] text-[#475569]">
            Target University, Study Level, Program &amp; Intake
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              1. PREFERRED PARTNER UNIVERSITY *
            </label>
            <select
              aria-label="Preferred partner university"
              value={universityId}
              onChange={(e) => handleUniversityChange(e.target.value)}
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111]"
            >
              <option value="">— Select University —</option>
              {PARTNER_UNIVERSITIES.map((uni) => (
                <option key={uni.id} value={uni.id}>
                  {uni.name} ({uni.country})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[#475569]">
              Select partner institution to load available degree levels.
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              2. AVAILABLE DEGREE / STUDY LEVEL *
            </label>
            <select
              aria-label="Available study level"
              disabled={!selectedUniversity}
              value={studyLevel}
              onChange={(e) => {
                setStudyLevel(e.target.value);
                setCatalogCourse("");
              }}
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF]"
            >
              <option value="">
                {selectedUniversity
                  ? "— Select Study Level —"
                  : "— Select University First —"}
              </option>
              {availableLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[#475569]">
              Levels offered at selected university.
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              3. PREFERRED COURSE / DEGREE PROGRAM *
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                aria-label="Catalog course"
                disabled={availableCourses.length === 0}
                value={catalogCourse}
                onChange={(e) => {
                  setCatalogCourse(e.target.value);
                  setCustomCourseTitle(e.target.value);
                }}
                className="h-9 rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs text-[#111111] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF]"
              >
                <option value="">— Select Catalog Course —</option>
                {availableCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Input
                value={customCourseTitle}
                onChange={(e) => setCustomCourseTitle(e.target.value)}
                placeholder="Course title (e.g. BSc Computer Science)"
                className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
              />
            </div>
            <p className="text-[10px] text-[#475569]">
              Courses filtered by university and selected study level.
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              4. AVAILABLE TARGET INTAKE *
            </label>
            <select
              aria-label="Available target intake"
              disabled={availableIntakes.length === 0}
              value={targetIntake}
              onChange={(e) => setTargetIntake(e.target.value)}
              className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF]"
            >
              <option value="">— Select Intake —</option>
              {availableIntakes.map((intake) => (
                <option key={intake} value={intake}>
                  {intake}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[#475569]">
              Offered intake semesters for chosen course offering.
            </p>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              5. ADDITIONAL INFORMATION / SPECIAL REQUESTS
            </label>
            <Input
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Scholarship requests, accommodation preferences, or specific notes for university admissions..."
              className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
            />
          </div>
        </div>
      </section>

      {/* 4. Document Management */}
      <section className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <FolderOpen className="size-3.5 text-[#2563EB]" />
            4. Document Management
          </span>
          <span className="text-[11px] text-[#475569]">
            Upload required verification documents (PDF, JPG, PNG — Max 15MB each)
          </span>
        </div>

        <div className="p-5 space-y-5">
          {/* Active Requirements Checklist */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                <FileCheck className="size-3.5 text-[#2563EB]" />
                Active Document Requirements Checklist:
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className={
                    slotFiles.passport
                      ? "inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2.5 py-1 font-medium text-white"
                      : "inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-2.5 py-1 font-medium text-[#334155]"
                  }
                >
                  <Check className="size-3" />
                  Passport Copy
                </span>
                <span
                  className={
                    slotFiles.aadhaar
                      ? "inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2.5 py-1 font-medium text-white"
                      : "inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-2.5 py-1 text-[#475569]"
                  }
                >
                  Aadhaar Card (Optional)
                </span>
                {englishTestType === "IELTS" && (
                  <span
                    className={
                      slotFiles.english
                        ? "inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2.5 py-1 font-medium text-white"
                        : "inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-2.5 py-1 font-medium text-[#334155]"
                    }
                  >
                    <Check className="size-3" />
                    IELTS TRF Certificate
                  </span>
                )}
              </div>
            </div>
            <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-[10px] font-semibold text-[#1D4ED8]">
              Universal Standard
            </span>
          </div>

          {/* 1. Identification Documents */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#111111]">
              1. Identification Documents
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                  PASSPORT COPY (FIRST &amp; ADDRESS PAGES) *
                </label>
                <div className="flex h-9 items-center gap-2 rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs">
                  <label className="cursor-pointer rounded border border-[#D1D5DB] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#111111] hover:bg-[#E5E7EB]">
                    Choose File
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleSlotFileChange("passport", e)}
                      className="sr-only"
                    />
                  </label>
                  <span className="truncate text-[#475569]">
                    {slotFiles.passport?.fileName ?? "No file chosen"}
                  </span>
                </div>
                <p className="text-[10px] text-[#475569]">
                  Clear scanned copy of student&apos;s passport (Auto-attached if AI scan was used).
                </p>
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                  AADHAAR CARD (GOVERNMENT ID)
                  <span className="rounded border border-[#E5E7EB] px-1.5 py-0 text-[9px] text-[#475569]">
                    OPTIONAL
                  </span>
                </label>
                <div className="flex h-9 items-center gap-2 rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs">
                  <label className="cursor-pointer rounded border border-[#D1D5DB] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#111111] hover:bg-[#E5E7EB]">
                    Choose File
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleSlotFileChange("aadhaar", e)}
                      className="sr-only"
                    />
                  </label>
                  <span className="truncate text-[#475569]">
                    {slotFiles.aadhaar?.fileName ?? "No file chosen"}
                  </span>
                </div>
                <p className="text-[10px] text-[#475569]">
                  Aadhaar Card front and back scanned copy (Optional supporting identification).
                </p>
              </div>
            </div>
          </div>

          {/* 2. General & Optional Supporting Documents */}
          <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
              <Paperclip className="size-3.5" />
              2. General &amp; Optional Supporting Documents
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SUPPORTING_DOC_SLOTS.map((slot) => {
                const isIeltsSlot =
                  slot.key === "english" && englishTestType === "IELTS";
                const labelText = isIeltsSlot
                  ? "IELTS TRF CERTIFICATE *"
                  : slot.label;
                const hintText = isIeltsSlot
                  ? "Upload official IELTS Test Report Form (TRF) PDF or scan."
                  : slot.hint;

                return (
                  <div key={slot.key} className="space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                      {labelText}
                    </label>
                    <div className="flex h-9 items-center gap-2 rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs">
                      <label className="shrink-0 cursor-pointer rounded border border-[#D1D5DB] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#111111] hover:bg-[#E5E7EB]">
                        Choose File
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleSlotFileChange(slot.key, e)}
                          className="sr-only"
                        />
                      </label>
                      <span className="truncate text-[#475569]">
                        {slotFiles[slot.key]?.fileName ?? "No file chosen"}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#475569]">{hintText}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Other Supporting Documents Multi-File Dropzone */}
          <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
              <span>OTHER SUPPORTING DOCUMENTS (OPTIONAL)</span>
              <span className="text-[#475569]">
                DRAG &amp; DROP MULTIPLE FILES (PDF, IMAGES, DOC, DOCX UP TO 15MB EACH)
              </span>
            </div>

            <label className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-6 text-center cursor-pointer hover:bg-[#F3F4F6]">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#9CA3AF] text-white">
                <Upload className="size-4" />
              </div>
              <p className="mt-2 text-xs font-medium text-[#111111]">
                Drag &amp; drop files here, or{" "}
                <span className="underline">browse</span>
              </p>
              <p className="mt-0.5 text-[11px] text-[#475569]">
                Statement of Purpose (SOP), letters of recommendation, apostille copies, or portfolio
              </p>
              <input
                type="file"
                multiple
                onChange={handleExtraMultiUpload}
                className="sr-only"
              />
            </label>

            {extraSupportingDocs.length > 0 && (
              <div className="divide-y divide-[#F3F4F6] rounded-md border border-[#E5E7EB]">
                {extraSupportingDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between px-3 py-2 text-xs"
                  >
                    <span className="font-mono text-[#111111]">
                      {doc.fileName} ({doc.sizeLabel})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExtraSupportingDocs((prev) =>
                          prev.filter((d) => d.id !== doc.id)
                        )
                      }
                      className="text-[#DC2626] hover:underline cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Google Drive Folder Link */}
          <div className="space-y-1.5 border-t border-[#E2E8F0] pt-4">
            <label className="block text-xs font-medium text-[#334155]">
              Google Drive Folder Link (Optional)
            </label>
            <Input
              type="url"
              value={referenceLink}
              onChange={(e) => setReferenceLink(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/... (auto-linked if left blank)"
              className="h-9 rounded-lg border-[#CBD5E1] text-xs"
            />
            <p className="text-xs text-[#475569]">
              Uploaded documents are viewable directly inside the CRM and through this shared Google Drive folder for Super Admin, Operations, and Universities.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => handleSave("Draft")}
          className="inline-flex h-9 items-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
        >
          <Save className="mr-1.5 size-3.5" />
          Save Draft
        </button>
        <button
          type="button"
          onClick={() => handleSave("Submit")}
          className="inline-flex h-9 items-center rounded-lg bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8] shadow-xs cursor-pointer"
        >
          <Send className="mr-1.5 size-3.5" />
          Submit Application
        </button>
      </div>
    </div>
  );
}
