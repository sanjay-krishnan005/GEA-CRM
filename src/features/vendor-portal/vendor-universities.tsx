"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Globe2 } from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";

export function VendorUniversitiesView() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">
          Partner Universities
        </h1>
        <p className="text-xs text-[#475569]">
          Accredited partner institutions available in your GEA-SK network.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PARTNER_UNIVERSITIES.map((uni) => (
          <div
            key={uni.id}
            className="rounded-xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="inline-flex size-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Building2 className="size-4" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#334155]">
                  <Globe2 className="size-3" />
                  {uni.country}
                </span>
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">{uni.name}</h2>
                <p className="text-xs text-[#475569]">
                  {uni.city}, {uni.country}
                </p>
              </div>
              <div className="space-y-1 text-xs text-[#475569]">
                <p>
                  <strong className="font-semibold text-[#0F172A]">Levels:</strong>{" "}
                  {uni.levels.join(", ")}
                </p>
                <p>
                  <strong className="font-semibold text-[#0F172A]">Intakes:</strong>{" "}
                  {uni.intakes.join(", ")}
                </p>
                <p>
                  <strong className="font-semibold text-[#0F172A]">Tuition:</strong>{" "}
                  {uni.tuitionRange}
                </p>
              </div>
            </div>

            <Link
              href={`/vendor/applications/new?universityId=${uni.id}`}
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Start Application
              <ArrowRight className="size-3.5 text-[#2563EB]" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
