"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";

const DOCUMENT_GUIDE = [
  {
    title: "Passport Copy",
    note: "Front and address pages in one PDF or clear photo.",
  },
  {
    title: "Academic Marksheets",
    note: "10th, 12th, and degree transcripts or provisional certificates.",
  },
  {
    title: "English Test Score",
    note: "IELTS TRF, PTE, TOEFL, or Medium of Instruction letter.",
  },
  {
    title: "Supporting Files (Optional)",
    note: "CV / resume, Statement of Purpose, or recommendation letters.",
  },
];

export function VendorUniversitiesView() {
  const { universities } = useVendorPortal();
  const activeUnis = universities.filter((u) => u.active);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
          Resources &amp; Partner Universities
        </h1>
        <p className="mt-0.5 text-sm text-[#6B7280]">
          Document checklist and accredited partner universities open for student applications.
        </p>
      </div>

      {/* Document Checklist Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
          <FileText className="size-4 text-[#1A73E8]" />
          Student Document Checklist
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DOCUMENT_GUIDE.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 space-y-1"
            >
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                <CheckCircle2 className="size-4 text-[#1A73E8] shrink-0" />
                {item.title}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Universities */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Partner Universities ({activeUnis.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {activeUnis.map((uni) => (
            <div
              key={uni.id}
              className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="inline-flex size-10 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#1A73E8]">
                    <Building2 className="size-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-medium text-[#334155]">
                    <Globe2 className="size-3.5" />
                    {uni.country}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    {uni.name}
                  </h3>
                  <p className="text-sm text-[#475569]">
                    {uni.city}, {uni.country}
                  </p>
                </div>
                <div className="space-y-1.5 text-sm text-[#475569]">
                  <p>
                    <strong className="font-semibold text-[#0F172A]">
                      Levels:
                    </strong>{" "}
                    {uni.levels.join(", ")}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#0F172A]">
                      Intakes:
                    </strong>{" "}
                    {uni.intakes.join(", ")}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#0F172A]">
                      Tuition:
                    </strong>{" "}
                    {uni.tuitionRange}
                  </p>
                </div>
              </div>

              <Link
                href={`/vendor/applications/new?universityId=${uni.id}`}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1A73E8] text-sm font-medium text-white hover:bg-[#1557B0]"
              >
                Start Application
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
