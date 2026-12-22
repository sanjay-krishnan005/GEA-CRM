"use client";

import React, { useMemo, useState } from "react";
import {
  Building,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Percent,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type {
  PartnerPayoutRule,
  PartnerRecord,
} from "@/features/crm-store/crm-types";
import { generatePartnerCode } from "@/features/crm-store/id-generator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";

export function MasterPartnersPortal({
  defaultOpenAdd = false,
}: {
  defaultOpenAdd?: boolean;
}) {
  const { partners, applications, addPartner, updatePartner } = useCrmStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(defaultOpenAdd);
  const [notice, setNotice] = useState<string | null>(null);

  // Add Partner form fields (Image 4)
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber1, setContactNumber1] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [country, setCountry] = useState("India");
  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscSwift, setIfscSwift] = useState("");
  const [branch, setBranch] = useState("");
  const [agreementTitle, setAgreementTitle] = useState(
    "GEA-SK Partner Commission Agreement 2026"
  );
  const [agreementDriveLink, setAgreementDriveLink] = useState("");
  const [defaultPayoutRate, setDefaultPayoutRate] = useState(
    "12% of First-Year Tuition"
  );

  const previewCode = useMemo(
    () => generatePartnerCode(country || "India", partners.length + 1),
    [country, partners.length]
  );

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return partners.filter(
      (p) =>
        !q ||
        p.partnerCode.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q)
    );
  }, [partners, searchQuery]);

  function getPartnerCounts(partnerId: string) {
    const list = applications.filter((a) => a.partnerId === partnerId);
    const accepted = list.filter((a) => a.status === "Approved Offers").length;
    const rejected = list.filter((a) => a.status === "Rejected").length;
    const inProcess = list.filter(
      (a) =>
        a.status === "Pending Verification" ||
        a.status === "Resubmit Requested" ||
        a.status === "Verified by GEA-SK"
    ).length;
    return { accepted, inProcess, rejected };
  }

  function handleAddPartner(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !country.trim()) return;

    const created = addPartner({
      name: name.trim(),
      contactPerson: contactPerson.trim() || name.trim(),
      email: email.trim() || "partner@example.com",
      contactNumber1: contactNumber1.trim() || "+91 00000 00000",
      district: district.trim() || city.trim(),
      city: city.trim(),
      state: stateName.trim() || city.trim(),
      country: country.trim(),
      bankDetails: {
        bankName: bankName.trim() || "Pending Bank Setup",
        accountHolder: accountHolder.trim() || name.trim(),
        accountNumber: accountNumber.trim() || "—",
        ifscSwift: ifscSwift.trim() || "—",
        branch: branch.trim() || city.trim(),
      },
      agreement: {
        title: agreementTitle.trim(),
        signedDate: "2026-12-20",
        fileName: `${name.trim().replace(/\s+/g, "_")}_Agreement.pdf`,
        referenceLink:
          agreementDriveLink.trim() ||
          `https://drive.google.com/drive/folders/${previewCode.toLowerCase()}`,
        status: "Signed",
      },
      payoutSheet: [
        {
          id: `rule-${Date.now()}`,
          levelOrProgram: "Standard Degree Programs (Bachelor's & Master's)",
          commissionType: "Percentage",
          amountOrRate: defaultPayoutRate.trim() || "12% of First-Year Tuition",
          currency: "EUR / GBP / INR",
          notes: "Synced automatically to Partner's Commission Console.",
        },
      ],
    });

    setNotice(
      `Partner ${created.name} created with auto-generated code ${created.partnerCode}. Bank Details, Agreement & Payout Sheet synced to Vendor Console.`
    );
    setName("");
    setContactPerson("");
    setEmail("");
    setContactNumber1("");
    setDistrict("");
    setCity("");
    setStateName("");
    setBankName("");
    setAccountHolder("");
    setAccountNumber("");
    setIfscSwift("");
    setBranch("");
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Partners Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Auto-generate Partner Codes, configure Bank Details, Agreements &amp; Payout Sheets (synced live to each Vendor Console), and track application outcomes.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer shrink-0"
        >
          <Plus className="mr-1.5 size-4" />
          Add Partner
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Search Bar */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#475569]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by Partner Code, Name, District, City, Country..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <span className="text-xs font-semibold text-[#334155]">
          {filteredPartners.length} Partner{filteredPartners.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Partners Table (Image 4: Code | Name | District | City | State | Country | Accepted / In process / Rejected) */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            List of Partners (Auto-Generated Codes)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">District / City</th>
                <th className="px-4 py-3.5">State / Country</th>
                <th className="px-4 py-3.5">Applications (Accepted / In process / Rejected)</th>
                <th className="px-4 py-3.5 text-right">Vendor Setup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredPartners.map((partner) => {
                const counts = getPartnerCounts(partner.id);
                return (
                  <tr
                    key={partner.id}
                    className="hover:bg-[#F5F3FF]/50 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-[#5B21B6] whitespace-nowrap">
                      {partner.partnerCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {partner.name}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {partner.contactPerson} · {partner.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#334155]">
                      {partner.district}, {partner.city}
                    </td>
                    <td className="px-4 py-3.5 text-[#334155]">
                      {partner.state}, {partner.country}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-semibold text-[#166534]">
                          Accepted: {counts.accepted}
                        </span>
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-semibold text-[#92400E]">
                          In process: {counts.inProcess}
                        </span>
                        <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 font-semibold text-[#991B1B]">
                          Rejected: {counts.rejected}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <PartnerConfigSheet
                        partner={partner}
                        counts={counts}
                        onSave={(patch) => {
                          updatePartner(partner.id, patch);
                          setNotice(
                            `Updated ${partner.name} (${partner.partnerCode}) — synced to Vendor Commission Console.`
                          );
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Partner Dialog (Image 4) */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-xl rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#DDD6FE] bg-[#EDE9FE]/60 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
              <DialogTitle className="text-sm font-bold text-[#4C1D95]">
                Add Partner (Auto-Generates Partner Code)
              </DialogTitle>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6] border border-[#C4B5FD]">
                {previewCode}
              </span>
            </div>
          </div>

          <form
            onSubmit={handleAddPartner}
            className="max-h-[75vh] overflow-y-auto p-6 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Partner Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Global Reach Partners"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Contact Person
                </label>
                <Input
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Primary coordinator name"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@example.com"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Contact Phone
                </label>
                <Input
                  value={contactNumber1}
                  onChange={(e) => setContactNumber1(e.target.value)}
                  placeholder="+91 98000 00000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-[#E2E8F0] pt-3">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  District
                </label>
                <Input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="District"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  City *
                </label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  State
                </label>
                <Input
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Country *
                </label>
                <Input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
              <p className="font-bold text-[#0F172A]">
                Bank Details (Shown in Vendor Console)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Bank Name"
                />
                <Input
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Account Holder Name"
                />
                <Input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Account Number"
                />
                <Input
                  value={ifscSwift}
                  onChange={(e) => setIfscSwift(e.target.value)}
                  placeholder="IFSC / SWIFT Code"
                />
                <Input
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Branch Location"
                  className="sm:col-span-2"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
              <p className="font-bold text-[#0F172A]">
                Agreement &amp; Payout Sheet (Shown in Vendor Console)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  value={agreementTitle}
                  onChange={(e) => setAgreementTitle(e.target.value)}
                  placeholder="Agreement Title"
                />
                <Input
                  value={defaultPayoutRate}
                  onChange={(e) => setDefaultPayoutRate(e.target.value)}
                  placeholder="Default Payout Rate (e.g. 12% of Tuition)"
                />
                <Input
                  type="url"
                  value={agreementDriveLink}
                  onChange={(e) => setAgreementDriveLink(e.target.value)}
                  placeholder="Google Drive Agreement Folder URL (optional)"
                  className="sm:col-span-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#CBD5E1] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Create Partner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PartnerConfigSheet({
  partner,
  counts,
  onSave,
}: {
  partner: PartnerRecord;
  counts: { accepted: number; inProcess: number; rejected: number };
  onSave: (patch: Partial<PartnerRecord>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"bank" | "agreement" | "payout">("bank");

  const [bankName, setBankName] = useState(partner.bankDetails.bankName);
  const [accountHolder, setAccountHolder] = useState(
    partner.bankDetails.accountHolder
  );
  const [accountNumber, setAccountNumber] = useState(
    partner.bankDetails.accountNumber
  );
  const [ifscSwift, setIfscSwift] = useState(partner.bankDetails.ifscSwift);
  const [branch, setBranch] = useState(partner.bankDetails.branch);

  const [agreementTitle, setAgreementTitle] = useState(partner.agreement.title);
  const [signedDate, setSignedDate] = useState(partner.agreement.signedDate);
  const [fileName, setFileName] = useState(partner.agreement.fileName);
  const [referenceLink, setReferenceLink] = useState(
    partner.agreement.referenceLink
  );
  const [agreementStatus, setAgreementStatus] = useState<"Signed" | "Pending">(
    partner.agreement.status
  );

  const [payoutRules, setPayoutRules] = useState<PartnerPayoutRule[]>(
    partner.payoutSheet
  );
  const [newProgram, setNewProgram] = useState("");
  const [newRate, setNewRate] = useState("");
  const [newCurrency, setNewCurrency] = useState("EUR / INR");

  function handleSaveBank(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      bankDetails: {
        bankName,
        accountHolder,
        accountNumber,
        ifscSwift,
        branch,
      },
    });
    setOpen(false);
  }

  function handleSaveAgreement(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      agreement: {
        title: agreementTitle,
        signedDate,
        fileName,
        referenceLink,
        status: agreementStatus,
      },
    });
    setOpen(false);
  }

  function handleAddRule() {
    if (!newProgram.trim() || !newRate.trim()) return;
    const next = [
      ...payoutRules,
      {
        id: `rule-${Date.now()}`,
        levelOrProgram: newProgram.trim(),
        commissionType: newRate.includes("%")
          ? ("Percentage" as const)
          : ("Fixed" as const),
        amountOrRate: newRate.trim(),
        currency: newCurrency.trim() || "INR",
      },
    ];
    setPayoutRules(next);
    onSave({ payoutSheet: next });
    setNewProgram("");
    setNewRate("");
  }

  function handleRemoveRule(ruleId: string) {
    const next = payoutRules.filter((r) => r.id !== ruleId);
    setPayoutRules(next);
    onSave({ payoutSheet: next });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 rounded-lg border-[#C4B5FD] bg-[#F5F3FF] px-3 text-xs font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          />
        }
      >
        <Building2 className="mr-1.5 size-3.5" />
        Manage Partner
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[56vw] lg:w-[50vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-md bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#4C1D95]">
              {partner.partnerCode}
            </span>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
              Accepted: {counts.accepted}
            </span>
            <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
              In process: {counts.inProcess}
            </span>
            <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-semibold text-[#991B1B]">
              Rejected: {counts.rejected}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {partner.name}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#475569]">
            {partner.district}, {partner.city}, {partner.state}, {partner.country} · Syncs directly to this Partner&apos;s Vendor Console
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-wrap items-center gap-2 border-b border-[#CBD5E1] bg-white px-6 py-2.5">
          {(
            [
              { key: "bank", label: "Bank Details", icon: Building },
              { key: "agreement", label: "Agreement", icon: FileSignature },
              { key: "payout", label: "Payout Sheet", icon: Percent },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  tab === item.key
                    ? "bg-[#6D28D9] text-white"
                    : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6 text-xs">
          {tab === "bank" && (
            <form onSubmit={handleSaveBank} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Bank Name
                  </label>
                  <Input
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Account Holder
                  </label>
                  <Input
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Account Number
                  </label>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    IFSC / SWIFT
                  </label>
                  <Input
                    value={ifscSwift}
                    onChange={(e) => setIfscSwift(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="block font-semibold text-[#1E293B]">
                    Branch
                  </label>
                  <Input
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Bank Details (Sync to Vendor)
              </Button>
            </form>
          )}

          {tab === "agreement" && (
            <form onSubmit={handleSaveAgreement} className="space-y-4">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Agreement Title
                </label>
                <Input
                  value={agreementTitle}
                  onChange={(e) => setAgreementTitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Signed Date
                  </label>
                  <Input
                    type="date"
                    value={signedDate}
                    onChange={(e) => setSignedDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Status
                  </label>
                  <select
                    aria-label="Agreement status"
                    value={agreementStatus}
                    onChange={(e) =>
                      setAgreementStatus(e.target.value as "Signed" | "Pending")
                    }
                    className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
                  >
                    <option value="Signed">Signed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Agreement PDF Filename
                </label>
                <Input
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Google Drive Agreement Link
                </label>
                <div className="flex gap-2">
                  <Input
                    type="url"
                    value={referenceLink}
                    onChange={(e) => setReferenceLink(e.target.value)}
                  />
                  <a
                    href={referenceLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-semibold text-[#5B21B6] hover:bg-[#F5F3FF]"
                  >
                    Drive
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Agreement (Sync to Vendor)
              </Button>
            </form>
          )}

          {tab === "payout" && (
            <div className="space-y-4">
              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#CBD5E1]">
                {payoutRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-2 px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {rule.levelOrProgram}
                      </p>
                      <p className="text-xs font-bold text-[#16A34A]">
                        {rule.amountOrRate} ({rule.currency})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.id)}
                      className="text-[#DC2626] hover:underline cursor-pointer"
                      aria-label="Remove payout rule"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-3">
                <p className="font-bold text-[#0F172A]">
                  (+) Add Payout Rate Rule
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <Input
                    value={newProgram}
                    onChange={(e) => setNewProgram(e.target.value)}
                    placeholder="Level / Program"
                    className="sm:col-span-2"
                  />
                  <Input
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    placeholder="Currency"
                  />
                  <Input
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value)}
                    placeholder="Rate (e.g. 15% of Tuition or ₹50,000)"
                    className="sm:col-span-2"
                  />
                  <Button
                    type="button"
                    onClick={handleAddRule}
                    className="h-9 rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                  >
                    Add Rule
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
