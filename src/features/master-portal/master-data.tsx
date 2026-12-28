"use client";

import React, { useState } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Percent,
  Plus,
  Trash2,
} from "lucide-react";
// Universities loaded dynamically from useCrmStore()
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

type MasterCatalogTab =
  | "countries"
  | "universities"
  | "courses"
  | "checklists";

const STANDARD_INTAKES = [
  { label: "Autumn 2026 (Aug / Sep)", window: "Main Degree Intake", status: "Active" },
  { label: "Winter 2026 (Oct / Nov)", window: "European & German Intake", status: "Active" },
  { label: "Spring 2027 (Jan / Feb)", window: "Mid-Year Intake", status: "Active" },
  { label: "Summer 2027 (May / Jun)", window: "Short & Foundation Programs", status: "Open Soon" },
];

const STANDARD_DOCUMENT_CHECKLIST = [
  { slot: "Passport Copy", requiredFor: "All Applications", format: "PDF / JPG" },
  { slot: "Academic Transcripts & Marksheets", requiredFor: "Bachelor's & Master's", format: "PDF" },
  { slot: "English Proficiency (IELTS / TOEFL / PTE)", requiredFor: "International Admissions", format: "PDF" },
  { slot: "Statement of Purpose & CV", requiredFor: "Master's / Postgraduate", format: "PDF / DOCX" },
];

export function MasterDataPortal() {
  const {
    countries,
    addCountry,
    toggleCountryActive,
    deleteCountry,
    universities,
    addUniversity,
    toggleUniversityActive,
    deleteUniversity,
    masterCourses,
    addMasterCourse,
    deleteMasterCourse,
  } = useCrmStore();

  const [activeTab, setActiveTab] = useState<MasterCatalogTab>("countries");
  const [notice, setNotice] = useState<string | null>(null);

  // Add Country
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryIso, setNewCountryIso] = useState("");
  const [newCountryCurrency, setNewCountryCurrency] = useState("EUR");

  // Add Partner University
  const [uniName, setUniName] = useState("");
  const [uniCity, setUniCity] = useState("");
  const [uniCountry, setUniCountry] = useState("Germany");
  const [uniLevels, setUniLevels] = useState("Bachelor's Degree, Master's Degree");
  const [uniIntakes, setUniIntakes] = useState("Autumn 2026, Spring 2027");
  const [uniTuition, setUniTuition] = useState("");
  const [uniEmail, setUniEmail] = useState("");
  const [savingUni, setSavingUni] = useState(false);

  // Add Course Commission Rule
  const [ruleUniId, setRuleUniId] = useState(
    universities[0]?.id ?? "uni-kth"
  );
  const [ruleCourseName, setRuleCourseName] = useState("");
  const [ruleLevel, setRuleLevel] = useState("Master's Degree");
  const [ruleTuition, setRuleTuition] = useState("1450000");
  const [ruleGrossPct, setRuleGrossPct] = useState("20");
  const [rulePartnerPct, setRulePartnerPct] = useState("75");

  function handleAddCountry(e: React.FormEvent) {
    e.preventDefault();
    if (!newCountryName.trim() || !newCountryIso.trim()) return;
    const created = addCountry({
      name: newCountryName.trim(),
      isoCode: newCountryIso.trim().toUpperCase(),
      currency: newCountryCurrency.trim().toUpperCase() || "EUR",
      active: true,
    });
    setNotice(`Added country ${created.name} (${created.isoCode}).`);
    setNewCountryName("");
    setNewCountryIso("");
  }

  async function handleAddUniversity(e: React.FormEvent) {
    e.preventDefault();
    if (!uniName.trim()) return;
    setSavingUni(true);
    try {
      const parsedLevels = uniLevels
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const parsedIntakes = uniIntakes
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const res = await addUniversity({
        name: uniName.trim(),
        city: uniCity.trim() || "Main Campus",
        country: uniCountry.trim() || "Global",
        levels: parsedLevels.length > 0 ? parsedLevels : ["Bachelor's Degree", "Master's Degree"],
        intakes: parsedIntakes.length > 0 ? parsedIntakes : ["Autumn 2026"],
        tuitionRange: uniTuition.trim() || "As per offer",
        admissionsEmail: uniEmail.trim() || undefined,
        active: true,
      });
      if (!res.ok) {
        setNotice(res.error || "Failed to add university.");
        return;
      }
      setNotice(`Added partner university "${uniName.trim()}".`);
      setUniName("");
      setUniCity("");
      setUniTuition("");
      setUniEmail("");
    } finally {
      setSavingUni(false);
    }
  }

  function handleAddCourseRule(e: React.FormEvent) {
    e.preventDefault();
    if (!ruleCourseName.trim() || universities.length === 0) return;
    const uni =
      universities.find((u) => u.id === ruleUniId) ??
      universities[0];
    const created = addMasterCourse({
      universityId: uni.id,
      universityName: uni.name,
      country: uni.country,
      studyLevel: ruleLevel,
      courseName: ruleCourseName.trim(),
      annualTuition: Number(ruleTuition) || 1450000,
      currency: "INR",
      grossCommissionPercent: Number(ruleGrossPct) || 20,
      partnerSharePercent: Number(rulePartnerPct) || 75,
      active: true,
    });
    setNotice(
      `Added commission rule for ${created.courseName} (${created.grossCommissionPercent}% gross / ${created.partnerSharePercent}% partner share).`
    );
    setRuleCourseName("");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">Master Data</h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Countries, partner universities, courses &amp; commission splits, intakes, and document checklists.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              {
                key: "countries",
                label: `Countries (${countries.length})`,
                icon: Globe2,
              },
              {
                key: "universities",
                label: `Universities (${universities.length})`,
                icon: Building2,
              },
              {
                key: "courses",
                label: `Courses & Commission Rules (${masterCourses.length})`,
                icon: Percent,
              },
              {
                key: "checklists",
                label: "Intakes & Document Checklist",
                icon: FileCheck2,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  activeTab === t.key
                    ? "bg-[#6D28D9] text-white"
                    : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                )}
              >
                <Icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* 1. Countries & Currencies */}
      {activeTab === "countries" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Destination Countries
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {countries.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{c.name}</p>
                    <p className="font-mono text-xs text-[#64748B]">
                      {c.isoCode} · {c.currency}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCountryActive(c.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold cursor-pointer",
                        c.active
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#F1F5F9] text-[#475569]"
                      )}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => {
                        deleteCountry(c.id);
                        setNotice(`Removed ${c.name} from Master Data.`);
                      }}
                      className="h-8 rounded-lg border-[#FCA5A5] px-2 text-xs text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddCountry}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-5 space-y-4 self-start"
          >
            <h3 className="text-sm font-bold text-[#0F172A]">
              Add Destination Country
            </h3>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Country Name *
              </label>
              <Input
                value={newCountryName}
                onChange={(e) => setNewCountryName(e.target.value)}
                placeholder="e.g. Netherlands"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  ISO Code *
                </label>
                <Input
                  value={newCountryIso}
                  onChange={(e) => setNewCountryIso(e.target.value)}
                  placeholder="NL"
                  maxLength={3}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Currency
                </label>
                <Input
                  value={newCountryCurrency}
                  onChange={(e) => setNewCountryCurrency(e.target.value)}
                  placeholder="EUR"
                  maxLength={4}
                />
              </div>
            </div>
            <Button
              type="submit"
              className="h-9 w-full rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
            >
              <Plus className="mr-1.5 size-3.5" />
              Save Country
            </Button>
          </form>
        </div>
      )}

      {/* 2. Partner Universities */}
      {activeTab === "universities" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {universities.length === 0 ? (
              <div className="md:col-span-2 rounded-xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#475569]">
                No partner universities configured yet. Add your first university on the right.
              </div>
            ) : (
              universities.map((uni) => {
                const linkedCourses = masterCourses.filter(
                  (c) => c.universityId === uni.id
                ).length;
                return (
                  <div
                    key={uni.id}
                    className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                          {uni.country}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            uni.active
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-[#E2E8F0] text-[#475569]"
                          )}
                        >
                          {uni.active ? "Active" : "Paused"} · {linkedCourses} rule
                          {linkedCourses === 1 ? "" : "s"}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {uni.name}
                      </h3>
                      <p className="text-xs text-[#475569]">
                        {uni.city}, {uni.country} · {uni.tuitionRange}
                      </p>
                      <p className="text-xs text-[#334155]">
                        <strong>Levels:</strong> {uni.levels.join(", ") || "—"}
                      </p>
                      <p className="text-xs font-medium text-[#166534]">
                        Intakes: {uni.intakes.join(", ") || "—"}
                      </p>
                      {uni.admissionsEmail && (
                        <p className="text-xs text-[#475569]">
                          Admissions: {uni.admissionsEmail}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-[#F1F5F9] pt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => toggleUniversityActive(uni.id)}
                        className="h-8 rounded-lg px-2.5 text-xs cursor-pointer"
                      >
                        {uni.active ? "Pause" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Delete ${uni.name}`}
                        onClick={async () => {
                          const res = await deleteUniversity(uni.id);
                          setNotice(
                            res.ok
                              ? `Removed "${uni.name}".`
                              : res.error || "Could not remove university."
                          );
                        }}
                        className="h-8 rounded-lg border-[#FCA5A5] px-2 text-xs text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={(e) => void handleAddUniversity(e)}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-4 space-y-3.5 self-start"
          >
            <h3 className="text-sm font-bold text-[#0F172A]">
              Add Partner University
            </h3>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                University Name *
              </label>
              <Input
                value={uniName}
                onChange={(e) => setUniName(e.target.value)}
                placeholder="e.g. RWTH Aachen University"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  City *
                </label>
                <Input
                  value={uniCity}
                  onChange={(e) => setUniCity(e.target.value)}
                  placeholder="e.g. Aachen"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Country *
                </label>
                <Input
                  value={uniCountry}
                  onChange={(e) => setUniCountry(e.target.value)}
                  placeholder="e.g. Germany"
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Degree Levels (comma separated)
              </label>
              <Input
                value={uniLevels}
                onChange={(e) => setUniLevels(e.target.value)}
                placeholder="Bachelor's Degree, Master's Degree"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Available Intakes (comma separated)
              </label>
              <Input
                value={uniIntakes}
                onChange={(e) => setUniIntakes(e.target.value)}
                placeholder="Winter 2026 (Oct), Summer 2027 (Apr)"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Tuition Range
              </label>
              <Input
                value={uniTuition}
                onChange={(e) => setUniTuition(e.target.value)}
                placeholder="e.g. €1,500 – €3,000 / sem"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Admissions Email (Optional)
              </label>
              <Input
                type="email"
                value={uniEmail}
                onChange={(e) => setUniEmail(e.target.value)}
                placeholder="admissions@university.edu"
              />
            </div>
            <Button
              type="submit"
              disabled={savingUni}
              className="h-9 w-full rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-60 cursor-pointer"
            >
              <Plus className="mr-1.5 size-3.5" />
              {savingUni ? "Saving..." : "Save University"}
            </Button>
          </form>
        </div>
      )}

      {/* 3. Courses & Commission Rules */}
      {activeTab === "courses" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Course &amp; Commission Agreements
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {masterCourses.map((crs) => (
                <div
                  key={crs.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {crs.courseName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {crs.universityName} · {crs.studyLevel} · Tuition ₹
                      {crs.annualTuition.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#5B21B6]">
                      Gross {crs.grossCommissionPercent}% · Partner{" "}
                      {crs.partnerSharePercent}%
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Delete ${crs.courseName}`}
                      onClick={() => {
                        deleteMasterCourse(crs.id);
                        setNotice(`Removed rule "${crs.courseName}".`);
                      }}
                      className="h-8 rounded-lg border-[#FCA5A5] px-2 text-xs text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddCourseRule}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-5 space-y-4 self-start"
          >
            <h3 className="text-sm font-bold text-[#0F172A]">
              Add Course Commission Rule
            </h3>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                University
              </label>
              <select
                value={ruleUniId}
                onChange={(e) => setRuleUniId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Course Name *
              </label>
              <Input
                value={ruleCourseName}
                onChange={(e) => setRuleCourseName(e.target.value)}
                placeholder="e.g. MSc Robotics & AI"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Study Level
                </label>
                <Input
                  value={ruleLevel}
                  onChange={(e) => setRuleLevel(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Annual Tuition (₹)
                </label>
                <Input
                  type="number"
                  value={ruleTuition}
                  onChange={(e) => setRuleTuition(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  University Gross %
                </label>
                <Input
                  type="number"
                  value={ruleGrossPct}
                  onChange={(e) => setRuleGrossPct(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Partner Share %
                </label>
                <Input
                  type="number"
                  value={rulePartnerPct}
                  onChange={(e) => setRulePartnerPct(e.target.value)}
                />
              </div>
            </div>
            <Button
              type="submit"
              className="h-9 w-full rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
            >
              <Plus className="mr-1.5 size-3.5" />
              Save Rule
            </Button>
          </form>
        </div>
      )}

      {/* 4. Intakes & Document Checklist */}
      {activeTab === "checklists" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <CalendarClock className="size-4 text-[#6D28D9]" />
                Standard Academic Intakes
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {STANDARD_INTAKES.map((intake) => (
                <div
                  key={intake.label}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {intake.label}
                    </p>
                    <p className="text-xs text-[#475569]">{intake.window}</p>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                    {intake.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileCheck2 className="size-4 text-[#6D28D9]" />
                Required Single-Entry Document Slots
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {STANDARD_DOCUMENT_CHECKLIST.map((doc) => (
                <div
                  key={doc.slot}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{doc.slot}</p>
                    <p className="text-xs text-[#475569]">{doc.requiredFor}</p>
                  </div>
                  <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#334155]">
                    {doc.format}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
