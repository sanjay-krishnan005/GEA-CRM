"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, GraduationCap, Search } from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import { Input } from "@/components/ui/input";

export function VendorCourseFinderView() {
  const [query, setQuery] = useState("");
  const [selectedUni, setSelectedUni] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const courses = useMemo(() => {
    const items: Array<{
      uniId: string;
      uniName: string;
      country: string;
      level: string;
      course: string;
      intakes: string[];
      tuition: string;
    }> = [];

    for (const uni of PARTNER_UNIVERSITIES) {
      for (const level of uni.levels) {
        const list = uni.coursesByLevel[level] ?? [];
        for (const course of list) {
          items.push({
            uniId: uni.id,
            uniName: uni.name,
            country: uni.country,
            level,
            course,
            intakes: uni.intakes,
            tuition: uni.tuitionRange,
          });
        }
      }
    }
    return items;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (selectedUni !== "all" && c.uniId !== selectedUni) return false;
      if (selectedLevel !== "all" && c.level !== selectedLevel) return false;
      if (
        q &&
        !c.course.toLowerCase().includes(q) &&
        !c.uniName.toLowerCase().includes(q) &&
        !c.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, query, selectedUni, selectedLevel]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111111]">Course Finder</h1>
          <p className="text-xs text-[#6B7280]">
            Search partner university programs and launch a pre-filled student application.
          </p>
        </div>
        <Link
          href="/vendor/applications/new"
          className="inline-flex h-9 items-center justify-center rounded-md bg-[#111111] px-4 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#262626]"
        >
          + NEW APPLICATION
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="md:col-span-2 relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search course, university, or country..."
            className="h-9 rounded-md border-[#E5E7EB] pl-8 text-xs"
          />
        </div>
        <select
          aria-label="Filter by university"
          value={selectedUni}
          onChange={(e) => setSelectedUni(e.target.value)}
          className="h-9 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#111111]"
        >
          <option value="all">All Universities</option>
          {PARTNER_UNIVERSITIES.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by study level"
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          className="h-9 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#111111]"
        >
          <option value="all">All Study Levels</option>
          <option value="Foundation Year">Foundation Year</option>
          <option value="Bachelor's Degree">Bachelor&apos;s Degree</option>
          <option value="Master's Degree">Master&apos;s Degree</option>
        </select>
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={`${item.uniId}-${item.level}-${item.course}`}
            className="rounded-lg border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <GraduationCap className="size-3.5 text-[#111111]" />
                  {item.level}
                </span>
                <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
                  {item.country}
                </span>
              </div>
              <h2 className="text-sm font-bold text-[#111111]">{item.course}</h2>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#4B5563]">
                <Building2 className="size-3.5 text-[#6B7280]" />
                {item.uniName}
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[#6B7280]">
                <span>Tuition: {item.tuition}</span>
                <span>· Intakes: {item.intakes.join(", ")}</span>
              </div>
            </div>

            <div className="border-t border-[#F3F4F6] pt-3 flex justify-end">
              <Link
                href={`/vendor/applications/new?uni=${encodeURIComponent(item.uniId)}&level=${encodeURIComponent(item.level)}&course=${encodeURIComponent(item.course)}&intake=${encodeURIComponent(item.intakes[0] ?? "")}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#111111] px-3.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#262626]"
              >
                Apply Now
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
