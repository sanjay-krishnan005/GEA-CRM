"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Eye,
  GraduationCap,
  Landmark,
  Mail,
  Pencil,
  Percent,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type {
  CrmStudentApplication,
  PartnerPayoutRule,
  PartnerRecord,
} from "@/features/crm-store/crm-types";
import { generatePartnerCode } from "@/features/crm-store/id-generator";
import { CrmDocumentPreviewButton } from "@/components/common/crm-document-preview";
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
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

export function MasterPartnersPortal({
  defaultOpenAdd = false,
}: {
  defaultOpenAdd?: boolean;
}) {
  const {
    partners,
    applications,
    invoices,
    commissions,
    addPartner,
    updatePartner,
    deletePartner,
  } = useCrmStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(defaultOpenAdd);
  const [deleteTarget, setDeleteTarget] = useState<PartnerRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add Partner fields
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
        p.contactPerson.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q)
    );
  }, [partners, searchQuery]);

  function getPartnerStats(partnerId: string) {
    const list = applications.filter((a) => a.partnerId === partnerId);
    const accepted = list.filter((a) => a.status === "Approved Offers").length;
    const rejected = list.filter((a) => a.status === "Rejected").length;
    const inProcess = list.filter(
      (a) =>
        a.status === "Pending Verification" ||
        a.status === "Resubmit Requested" ||
        a.status === "Verified by GEA-SK"
    ).length;
    return { total: list.length, accepted, inProcess, rejected };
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

    setNotice(`Added Partner ${created.name} (${created.partnerCode}).`);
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

  const [invitingPartnerId, setInvitingPartnerId] = useState<string | null>(null);

  async function handleInvitePartnerLogin(partner: PartnerRecord) {
    setInvitingPartnerId(partner.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: partner.email,
          fullName: partner.contactPerson || partner.name,
          role: "vendor",
          partnerId: partner.id,
          organizationName: partner.name,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { mode?: string; error?: string };
      if (!res.ok) {
        setNotice(data.error || `Unable to invite ${partner.email}.`);
      } else if (data.mode === "preview") {
        setNotice(
          `Invite setup queued for ${partner.email} (connect Supabase + Resend keys to send live activation links).`
        );
      } else {
        setNotice(
          `Activation invite sent via Resend to ${partner.email} (${partner.partnerCode}).`
        );
      }
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : `Network error while sending invite to ${partner.email}.`
      );
    } finally {
      setInvitingPartnerId(null);
    }
  }

  function confirmDeletePartner() {
    if (!deleteTarget) return;
    if (partners.length <= 1) {
      setNotice("At least one active partner account must remain.");
      setDeleteTarget(null);
      return;
    }
    deletePartner(deleteTarget.id);
    setNotice(
      `Deleted Partner ${deleteTarget.name} (${deleteTarget.partnerCode}).`
    );
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">Partners</h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Manage recruitment agencies and open any partner for applications, bank details, invoices, and commissions.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 rounded-lg bg-[#6D28D9] px-3.5 text-sm font-medium text-white hover:bg-[#5B21B6] cursor-pointer shrink-0"
        >
          <Plus className="mr-1.5 size-4" />
          Add Partner
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Search */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by partner name, code, city, or country..."
            className="h-10 pl-10 text-sm"
          />
        </div>
        <span className="text-sm font-medium text-[#475569]">
          {filteredPartners.length} Partner
          {filteredPartners.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Partners Directory Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Partner Code</th>
                <th className="px-5 py-3.5">Partner Name &amp; Contact</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Applications</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredPartners.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No partners match your search.
                  </td>
                </tr>
              ) : (
                filteredPartners.map((partner) => {
                  const stats = getPartnerStats(partner.id);
                  return (
                    <tr
                      key={partner.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-5 py-4 font-mono text-xs font-bold text-[#5B21B6] whitespace-nowrap">
                        {partner.partnerCode}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0F172A]">
                          {partner.name}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {partner.contactPerson} · {partner.email}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[#334155]">
                        {partner.city}, {partner.country}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-semibold text-[#0F172A]">
                            Total: {stats.total}
                          </span>
                          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-medium text-[#166534]">
                            Approved: {stats.accepted}
                          </span>
                          <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-medium text-[#92400E]">
                            In Process: {stats.inProcess}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <PartnerFullDetailSheet
                            partner={partner}
                            applications={applications.filter(
                              (a) => a.partnerId === partner.id
                            )}
                            invoices={invoices.filter(
                              (i) => i.partnerId === partner.id
                            )}
                            commissions={commissions.filter(
                              (c) => c.partnerId === partner.id
                            )}
                            onSave={(patch) => {
                              updatePartner(partner.id, patch);
                              setNotice(
                                `Saved updates for ${patch.name ?? partner.name} (${partner.partnerCode}).`
                              );
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={invitingPartnerId === partner.id}
                            onClick={() => void handleInvitePartnerLogin(partner)}
                            className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#5B21B6] hover:bg-[#F5F3FF] cursor-pointer"
                          >
                            <Mail className="mr-1 size-3.5" />
                            {invitingPartnerId === partner.id ? "Sending..." : "Invite Login"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Delete ${partner.name}`}
                            disabled={partners.length <= 1}
                            onClick={() => setDeleteTarget(partner)}
                            className="h-8 rounded-lg border-[#FCA5A5] bg-white px-2.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-6">
          <DialogTitle className="text-base font-bold text-[#0F172A]">
            Delete Partner?
          </DialogTitle>
          <p className="mt-2 text-sm text-[#475569]">
            Are you sure you want to remove{" "}
            <span className="font-semibold text-[#0F172A]">
              {deleteTarget?.name}
            </span>{" "}
            ({deleteTarget?.partnerCode}) from the active partners directory?
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="h-9 rounded-lg border-[#E5E7EB] text-sm cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={confirmDeletePartner}
              className="h-9 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              Delete Partner
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Partner Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-xl rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
              <DialogTitle className="text-base font-bold text-[#0F172A]">
                Add New Partner
              </DialogTitle>
              <span className="rounded-full bg-[#EDE9FE] px-3 py-0.5 font-mono text-xs font-bold text-[#5B21B6]">
                Code: {previewCode}
              </span>
            </div>
          </div>

          <form
            onSubmit={handleAddPartner}
            className="max-h-[75vh] overflow-y-auto p-6 space-y-4 text-sm"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Partner Organization Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Global Reach Partners"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Primary Contact Person
                </label>
                <Input
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Coordinator name"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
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
                <label className="block text-xs font-semibold text-[#334155]">
                  Phone Number
                </label>
                <Input
                  value={contactNumber1}
                  onChange={(e) => setContactNumber1(e.target.value)}
                  placeholder="+91 98000 00000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-[#E5E7EB] pt-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  District
                </label>
                <Input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="District"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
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
                <label className="block text-xs font-semibold text-[#334155]">
                  State
                </label>
                <Input
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[#E5E7EB] pt-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Bank Name
                </label>
                <Input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC Bank"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Account Holder Name
                </label>
                <Input
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Beneficiary name"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Account / IBAN Number
                </label>
                <Input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Account number"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  IFSC / SWIFT Code
                </label>
                <Input
                  value={ifscSwift}
                  onChange={(e) => setIfscSwift(e.target.value)}
                  placeholder="HDFC0001204"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[#E5E7EB] pt-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Agreement Title
                </label>
                <Input
                  value={agreementTitle}
                  onChange={(e) => setAgreementTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Default Payout Rate
                </label>
                <Input
                  value={defaultPayoutRate}
                  onChange={(e) => setDefaultPayoutRate(e.target.value)}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="block text-xs font-semibold text-[#334155]">
                  Shared Drive Folder Link
                </label>
                <Input
                  value={agreementDriveLink}
                  onChange={(e) => setAgreementDriveLink(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-5 font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Partner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PartnerFullDetailSheet({
  partner,
  applications,
  invoices,
  commissions,
  onSave,
}: {
  partner: PartnerRecord;
  applications: CrmStudentApplication[];
  invoices: ReturnType<typeof useCrmStore>["invoices"];
  commissions: ReturnType<typeof useCrmStore>["commissions"];
  onSave: (patch: Partial<PartnerRecord>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<
    "overview" | "applications" | "bank" | "commission" | "invoices"
  >("overview");
  const [selectedApp, setSelectedApp] =
    useState<CrmStudentApplication | null>(null);

  // Editable Profile fields
  const [name, setName] = useState(partner.name);
  const [contactPerson, setContactPerson] = useState(partner.contactPerson);
  const [email, setEmail] = useState(partner.email);
  const [contactNumber1, setContactNumber1] = useState(partner.contactNumber1);
  const [city, setCity] = useState(partner.city);
  const [stateName, setStateName] = useState(partner.state);
  const [country, setCountry] = useState(partner.country);

  // Bank fields
  const [bankName, setBankName] = useState(partner.bankDetails.bankName);
  const [accountHolder, setAccountHolder] = useState(
    partner.bankDetails.accountHolder
  );
  const [accountNumber, setAccountNumber] = useState(
    partner.bankDetails.accountNumber
  );
  const [ifscSwift, setIfscSwift] = useState(partner.bankDetails.ifscSwift);
  const [branch, setBranch] = useState(partner.bankDetails.branch);

  // Commission rules & Agreement
  const [payoutRules, setPayoutRules] = useState<PartnerPayoutRule[]>(
    partner.payoutSheet
  );
  const [newProgram, setNewProgram] = useState("");
  const [newRate, setNewRate] = useState("");

  function handleSaveOverview(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      name: name.trim() || partner.name,
      contactPerson: contactPerson.trim() || partner.contactPerson,
      email: email.trim() || partner.email,
      contactNumber1: contactNumber1.trim() || partner.contactNumber1,
      city: city.trim() || partner.city,
      state: stateName.trim() || partner.state,
      country: country.trim() || partner.country,
    });
  }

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
        currency: "EUR / INR",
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

  const totalPartnerCommission = commissions.reduce(
    (s, c) => s + c.commissionAmount,
    0
  );
  const totalInvoiced = invoices.reduce((s, i) => s + i.amountInvoiced, 0);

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
        Open Partner
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:max-w-3xl bg-white border-l border-[#E5E7EB] p-0 flex flex-col"
      >
        <SheetHeader className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-5 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6]">
              {partner.partnerCode}
            </span>
            <span className="text-xs text-[#475569]">
              {partner.city}, {partner.country}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {partner.name}
          </SheetTitle>
          <SheetDescription className="text-sm text-[#475569]">
            {applications.length} Application
            {applications.length === 1 ? "" : "s"} · ₹
            {totalInvoiced.toLocaleString("en-IN")} Invoiced · ₹
            {totalPartnerCommission.toLocaleString("en-IN")} Commission
          </SheetDescription>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              [
                { key: "overview", label: "Edit Profile", icon: Pencil },
                {
                  key: "applications",
                  label: `Students & Apps (${applications.length})`,
                  icon: GraduationCap,
                },
                { key: "bank", label: "Bank Details", icon: Landmark },
                { key: "commission", label: "Commission & Agreement", icon: Percent },
                {
                  key: "invoices",
                  label: `Invoices (${invoices.length})`,
                  icon: CreditCard,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setTab(item.key);
                    setSelectedApp(null);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    tab === item.key
                      ? "bg-[#6D28D9] text-white"
                      : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F1F5F9]"
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          {/* 1. Edit Partner Profile */}
          {tab === "overview" && (
            <form onSubmit={handleSaveOverview} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Partner Name
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Contact Person
                  </label>
                  <Input
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Phone Number
                  </label>
                  <Input
                    value={contactNumber1}
                    onChange={(e) => setContactNumber1(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    City
                  </label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    State / Country
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                    />
                    <Input
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="h-9 rounded-lg bg-[#6D28D9] px-5 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  Save Partner Details
                </Button>
              </div>
            </form>
          )}

          {/* 2. Partner Applications & Students */}
          {tab === "applications" && (
            <div className="space-y-4">
              {selectedApp ? (
                <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#5B21B6]">
                        {selectedApp.appRef}
                      </span>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {selectedApp.firstName} {selectedApp.lastName}
                      </h3>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedApp(null)}
                      className="h-8 rounded-lg text-xs cursor-pointer"
                    >
                      Back to List
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <p>
                      <span className="text-[#475569]">Passport:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">
                        {selectedApp.passportNumber}
                      </span>
                    </p>
                    <p>
                      <span className="text-[#475569]">Email:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">
                        {selectedApp.studentEmail}
                      </span>
                    </p>
                    <p>
                      <span className="text-[#475569]">University:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">
                        {selectedApp.universityName}
                      </span>
                    </p>
                    <p>
                      <span className="text-[#475569]">Course:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">
                        {selectedApp.programName} ({selectedApp.targetIntake})
                      </span>
                    </p>
                  </div>
                  <div className="space-y-2 border-t border-[#E5E7EB] pt-3">
                    <p className="text-xs font-semibold text-[#334155]">
                      Uploaded Documents ({selectedApp.documents.length})
                    </p>
                    {selectedApp.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {doc.label}
                          </p>
                          <p className="font-mono text-[#64748B]">
                            {doc.fileName}
                          </p>
                        </div>
                        <CrmDocumentPreviewButton
                          doc={doc}
                          studentName={`${selectedApp.firstName} ${selectedApp.lastName}`}
                          appRef={selectedApp.appRef}
                          driveFolderUrl={selectedApp.referenceLink}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : applications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E5E7EB] p-8 text-center text-sm text-[#475569]">
                  No student applications submitted by {partner.name} yet.
                </div>
              ) : (
                <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#E5E7EB] overflow-hidden">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#5B21B6]">
                            {app.appRef}
                          </span>
                          <span className="font-semibold text-[#0F172A]">
                            {app.firstName} {app.lastName}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">
                          {app.universityName} · {app.programName} · Updated{" "}
                          {formatDateShort(app.updatedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-medium text-[#4C1D95]">
                          {app.status}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedApp(app)}
                          className="h-8 rounded-lg border-[#E5E7EB] px-2.5 text-xs cursor-pointer"
                        >
                          <Eye className="mr-1 size-3.5" />
                          View Student
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. Bank Details */}
          {tab === "bank" && (
            <form onSubmit={handleSaveBank} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Bank Name
                  </label>
                  <Input
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Account Holder
                  </label>
                  <Input
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Account / IBAN Number
                  </label>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    IFSC / SWIFT
                  </label>
                  <Input
                    value={ifscSwift}
                    onChange={(e) => setIfscSwift(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Branch
                  </label>
                  <Input
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="h-9 rounded-lg bg-[#6D28D9] px-5 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  Save Bank Details
                </Button>
              </div>
            </form>
          )}

          {/* 4. Commission Rules & Agreement */}
          {tab === "commission" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#475569]">
                    Signed Agreement ({partner.agreement.signedDate})
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {partner.agreement.title}
                  </p>
                </div>
                <a
                  href={partner.agreement.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:underline"
                >
                  Open Drive Folder
                  <ExternalLink className="size-3.5" />
                </a>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  Partner Commission Payout Sheet
                </h3>
                {payoutRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {rule.levelOrProgram}
                      </p>
                      <p className="text-xs font-medium text-[#5B21B6]">
                        {rule.amountOrRate} · {rule.currency}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleRemoveRule(rule.id)}
                      className="h-8 rounded-lg border-[#FCA5A5] text-xs text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Add Payout Rule
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    value={newProgram}
                    onChange={(e) => setNewProgram(e.target.value)}
                    placeholder="Program level (e.g. MBA / Master's)"
                  />
                  <Input
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value)}
                    placeholder="Rate (e.g. 15% of Tuition)"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddRule}
                  className="h-8 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  Add Rule
                </Button>
              </div>
            </div>
          )}

          {/* 5. Partner Invoices & Commission Statements */}
          {tab === "invoices" && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  Invoices ({invoices.length})
                </h3>
                {invoices.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#E5E7EB] p-5 text-center text-xs text-[#475569]">
                    No invoices recorded for this partner yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#E5E7EB]">
                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {inv.invoiceNumber} · {inv.particular}
                          </p>
                          <p className="text-[#475569]">
                            Date: {inv.invoiceDate}
                            {inv.studentName ? ` · Student: ${inv.studentName}` : ""}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-[#0F172A]">
                            ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                          </p>
                          <span className="font-medium text-[#5B21B6]">
                            {inv.paymentStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  Commission Statements ({commissions.length})
                </h3>
                {commissions.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#E5E7EB] p-5 text-center text-xs text-[#475569]">
                    No commission statements generated for this partner yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#E5E7EB]">
                    {commissions.map((com) => (
                      <div
                        key={com.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {com.statementNumber} · {com.studentName}
                          </p>
                          <p className="text-[#475569]">
                            {com.universityName} · {com.appRef}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-[#166534]">
                            ₹{com.commissionAmount.toLocaleString("en-IN")}
                          </p>
                          <span className="font-medium text-[#5B21B6]">
                            {com.stage}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
