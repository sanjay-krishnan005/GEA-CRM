"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Globe2 } from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";

export function VendorUniversitiesView() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#111111]">
          Partner Universities
        </h1>
        <p className="text-xs text-[#6B7280]">
          Accredited partner institutions available in your GEA-SK network.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PARTNER_UNIVERSITIES.map((uni) => (
          <div
            key={uni.id}
            className="rounded-lg border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="inline-flex size-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB]">
                  <Building2 className="size-4 text-[#111111]" />
                </div>
                <span className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
                  <Globe2 className="size-3" />
                  {uni.country}
                </span>
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#111111]">{uni.name}</h2>
                <p className="text-xs text-[#6B7280]">
                  {uni.city}, {uni.country}
                </p>
              </div>
              <div className="space-y-1 text-xs text-[#4B5563]">
                <p>
                  <strong className="font-semibold text-[#111111]">Levels:</strong>{" "}
                  {uni.levels.join(", ")}
                </p>
                <p>
                  <strong className="font-semibold text-[#111111]">Intakes:</strong>{" "}
                  {uni.intakes.join(", ")}
                </p>
                <p>
                  <strong className="font-semibold text-[#111111]">Tuition:</strong>{" "}
                  {uni.tuitionRange}
                </p>
              </div>
            </div>

            <Link
              href="/vendor/course-finder"
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[#111111] bg-white text-[11px] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#F9FAFB]"
            >
              Browse Courses
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
