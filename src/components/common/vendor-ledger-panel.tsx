"use client";

import React, { useRef, useState } from "react";
import { readSheet } from "read-excel-file/browser";
import {
  Check,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SuccessBanner } from "@/components/common/state-panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CommissionLedgerRow, VendorAccount } from "@/types/crm";

interface VendorLedgerPanelProps {
  vendor: VendorAccount;
  /** "vendor" shows Name/Contact/Mail/Bank/SWIFT + single Commission; "admin" also shows Distributor + Direct/Distributed split */
  viewMode: "vendor" | "admin";
  readOnly?: boolean;
}

interface EditableProfileState {
  name: string;
  contact: string;
  mail: string;
  bankDetails: string;
  swiftNumber: string;
  distName: string;
  distBankDetails: string;
  distContact: string;
}

function normalizeHeader(cell: unknown): string {
  return String(cell ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function parseNumber(val: unknown): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  const cleaned = String(val ?? "").replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatCellDate(val: unknown): string {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }
  const str = String(val ?? "").trim();
  return str || "—";
}

function csvEscape(value: string | number): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvRows(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cells: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === "," && !inQuotes) {
          cells.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
      cells.push(current.trim());
      return cells;
    });
}

function extractImportFromGrid(grid: unknown[][]): {
  rows: CommissionLedgerRow[];
  profilePatch: Partial<EditableProfileState>;
} {
  const profilePatch: Partial<EditableProfileState> = {};
  if (grid.length === 0) return { rows: [], profilePatch };

  let headerIdx = grid.findIndex((row) =>
    row.some((cell) => {
      const h = normalizeHeader(cell);
      return (
        h.includes("universit") ||
        h.includes("univeristy") ||
        h === "invoice" ||
        h === "totalpay"
      );
    })
  );

  // Read optional profile header cells above the table (matching Excel screenshot format)
  const scanEnd = headerIdx > 0 ? headerIdx : Math.min(grid.length, 6);
  for (let r = 0; r < scanEnd; r++) {
    const row = grid[r] ?? [];
    for (let c = 0; c < row.length - 1; c++) {
      const key = normalizeHeader(row[c]);
      const val = String(row[c + 1] ?? "").trim();
      if (!val) continue;
      if (key === "name" && !profilePatch.name) profilePatch.name = val;
      if ((key === "contc" || key === "contact") && !profilePatch.contact)
        profilePatch.contact = val;
      if ((key === "mail" || key === "email") && !profilePatch.mail)
        profilePatch.mail = val;
      if (
        (key.includes("bankdstils") || key === "bankdetails") &&
        !profilePatch.bankDetails
      )
        profilePatch.bankDetails = val;
      if (
        (key.includes("sfit") || key.includes("swift")) &&
        !profilePatch.swiftNumber
      )
        profilePatch.swiftNumber = val;
      if (key === "distname") profilePatch.distName = val;
      if (key === "distbankdetails" || key === "bankdestils")
        profilePatch.distBankDetails = val;
      if (key === "distcontact" || key === "cont")
        profilePatch.distContact = val;
    }
  }

  if (headerIdx === -1) headerIdx = 0;
  const headerRow = grid[headerIdx] ?? [];
  const colIndex = (matchers: string[]): number =>
    headerRow.findIndex((c) => {
      const norm = normalizeHeader(c);
      return matchers.some((m) => norm.includes(m));
    });

  const idxSno = colIndex(["sno"]);
  const idxUni = colIndex(["universit", "univeristy"]);
  const idxDate1 = colIndex(["dateofpay", "firstpay", "paydate"]);
  const idxDate2 = colIndex(["secondpay"]);
  const idxTotal = colIndex(["totalpay", "total"]);
  const idxInvoice = colIndex(["invoice"]);
  const idxDirect = colIndex(["direct"]);
  const idxDist = colIndex(["distribut"]);
  const idxComm = colIndex(["commission", "commssion"]);

  const parsed: CommissionLedgerRow[] = [];
  for (let r = headerIdx + 1; r < grid.length; r++) {
    const row = grid[r];
    if (!row || row.every((c) => String(c ?? "").trim() === "")) continue;
    const normFirst = normalizeHeader(row[0]);
    if (normFirst === "direct" || normFirst === "distributed") continue;

    const university = String(
      (idxUni >= 0 ? row[idxUni] : row[1]) ?? ""
    ).trim();
    if (!university && !row[idxInvoice >= 0 ? idxInvoice : 5]) continue;

    const directVal = idxDirect >= 0 ? parseNumber(row[idxDirect]) : 0;
    const distVal = idxDist >= 0 ? parseNumber(row[idxDist]) : 0;
    const commVal =
      idxComm >= 0 ? parseNumber(row[idxComm]) : directVal + distVal;

    parsed.push({
      id: `imp-${Date.now()}-${r}`,
      sno:
        idxSno >= 0 && parseNumber(row[idxSno]) > 0
          ? parseNumber(row[idxSno])
          : parsed.length + 1,
      university: university || `University Entry ${parsed.length + 1}`,
      dateOfPay: formatCellDate(idxDate1 >= 0 ? row[idxDate1] : row[2]),
      secondPay: formatCellDate(idxDate2 >= 0 ? row[idxDate2] : row[3]),
      totalPay: parseNumber(idxTotal >= 0 ? row[idxTotal] : row[4]),
      invoice: String(
        (idxInvoice >= 0 ? row[idxInvoice] : row[5]) ?? "INV-NEW"
      ).trim(),
      commission: commVal || directVal,
      directCommission: directVal || commVal,
      distributedCommission: distVal,
    });
  }

  return { rows: parsed, profilePatch };
}

export function VendorLedgerPanel({
  vendor,
  viewMode,
  readOnly = false,
}: VendorLedgerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<EditableProfileState>({
    name: vendor.companyName,
    contact: vendor.primaryContactPhone,
    mail: vendor.primaryContactEmail,
    bankDetails: vendor.bankDetails,
    swiftNumber: vendor.swiftNumber,
    distName: vendor.distributor?.name ?? "",
    distBankDetails: vendor.distributor?.bankDetails ?? "",
    distContact: vendor.distributor?.contact ?? "",
  });
  const [draftProfile, setDraftProfile] = useState<EditableProfileState>(profile);
  const [editingProfile, setEditingProfile] = useState(false);

  const [rows, setRows] = useState<CommissionLedgerRow[]>(vendor.ledgerRows);
  const [notice, setNotice] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [addingRow, setAddingRow] = useState(false);

  const [newUni, setNewUni] = useState("");
  const [newDatePay, setNewDatePay] = useState("2026-12-15");
  const [newSecondPay, setNewSecondPay] = useState("Pending");
  const [newTotalPay, setNewTotalPay] = useState("");
  const [newInvoice, setNewInvoice] = useState("");
  const [newDirect, setNewDirect] = useState("");
  const [newDistributed, setNewDistributed] = useState("");

  function startEditing() {
    setDraftProfile(profile);
    setEditingProfile(true);
    setNotice(null);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfile(draftProfile);
    setEditingProfile(false);
    setNotice("Profile details updated.");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setNotice(null);

    try {
      let grid: unknown[][];
      if (file.name.toLowerCase().endsWith(".csv")) {
        const text = await file.text();
        grid = parseCsvRows(text);
      } else {
        grid = await readSheet(file);
      }

      const { rows: imported, profilePatch } = extractImportFromGrid(grid);
      if (imported.length === 0) {
        setImportError(
          "No payment rows matched expected columns (S.No, University, Date of Pay, Second Pay, Total Pay, Invoice, Commission)."
        );
        return;
      }

      if (Object.keys(profilePatch).length > 0) {
        setProfile((prev) => ({ ...prev, ...profilePatch }));
      }
      setRows((prev) => [
        ...prev,
        ...imported.map((item, idx) => ({ ...item, sno: prev.length + idx + 1 })),
      ]);
      setNotice(
        `Imported ${imported.length} row${imported.length > 1 ? "s" : ""} from ${file.name}.`
      );
    } catch {
      setImportError(
        "Unable to read this file. Please upload a valid .xlsx Excel workbook or .csv file."
      );
    } finally {
      e.target.value = "";
    }
  }

  function handleExportExcelCsv() {
    const lines: string[] = [];

    if (viewMode === "admin") {
      lines.push(",,admin");
      lines.push(
        [
          "name",
          csvEscape(profile.name),
          "bank details",
          csvEscape(profile.bankDetails),
          "dist name",
          csvEscape(profile.distName || "—"),
        ].join(",")
      );
      lines.push(
        [
          "",
          "",
          "swift number",
          csvEscape(profile.swiftNumber),
          "dist bank details",
          csvEscape(profile.distBankDetails || "—"),
          "dist contact",
          csvEscape(profile.distContact || "—"),
        ].join(",")
      );
      lines.push(["contact", csvEscape(profile.contact)].join(","));
      lines.push(["mail", csvEscape(profile.mail)].join(","));
      lines.push("");
      lines.push(
        "S.No,University,Date of Pay,Second Pay,Total Pay,Invoice,Direct,Distributed"
      );
      for (const r of rows) {
        lines.push(
          [
            r.sno,
            csvEscape(r.university),
            csvEscape(r.dateOfPay),
            csvEscape(r.secondPay),
            r.totalPay,
            csvEscape(r.invoice),
            r.directCommission,
            r.distributedCommission,
          ].join(",")
        );
      }
    } else {
      lines.push(",,vendor");
      lines.push(
        [
          "name",
          csvEscape(profile.name),
          "bank details",
          csvEscape(profile.bankDetails),
        ].join(",")
      );
      lines.push(["", "", "swift number", csvEscape(profile.swiftNumber)].join(","));
      lines.push(["contact", csvEscape(profile.contact)].join(","));
      lines.push(["mail", csvEscape(profile.mail)].join(","));
      lines.push("");
      lines.push("S.No,University,Date of Pay,Second Pay,Total Pay,Invoice,Commission");
      for (const r of rows) {
        lines.push(
          [
            r.sno,
            csvEscape(r.university),
            csvEscape(r.dateOfPay),
            csvEscape(r.secondPay),
            r.totalPay,
            csvEscape(r.invoice),
            r.commission,
          ].join(",")
        );
      }
    }

    const blob = new Blob([`${lines.join("\n")}\n`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${vendor.vendorCode}_${viewMode}_profile_export.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleAddRow(e: React.FormEvent) {
    e.preventDefault();
    if (!newUni.trim() || !newInvoice.trim()) return;
    const direct = parseNumber(newDirect);
    const distributed = parseNumber(newDistributed);
    const nextRow: CommissionLedgerRow = {
      id: `row-${Date.now()}`,
      sno: rows.length + 1,
      university: newUni.trim(),
      dateOfPay: newDatePay.trim() || "—",
      secondPay: newSecondPay.trim() || "Pending",
      totalPay: parseNumber(newTotalPay),
      invoice: newInvoice.trim(),
      commission: direct,
      directCommission: direct,
      distributedCommission: distributed,
    };
    setRows((prev) => [...prev, nextRow]);
    setNewUni("");
    setNewTotalPay("");
    setNewInvoice("");
    setNewDirect("");
    setNewDistributed("");
    setAddingRow(false);
    setNotice(`Added entry for ${nextRow.university}.`);
  }

  function handleRemoveRow(id: string) {
    setRows((prev) =>
      prev
        .filter((row) => row.id !== id)
        .map((row, index) => ({ ...row, sno: index + 1 }))
    );
  }

  const totalPaySum = rows.reduce((sum, r) => sum + r.totalPay, 0);
  const directSum = rows.reduce(
    (sum, r) => sum + (viewMode === "admin" ? r.directCommission : r.commission),
    0
  );
  const distributedSum = rows.reduce((sum, r) => sum + r.distributedCommission, 0);

  return (
    <div className="space-y-4">
      {/* Clean Editable Profile Card (Exact Excel Fields) */}
      <div className="crm-card rounded-xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#1F1F1F]">
              {viewMode === "admin" ? "Vendor & Distributor Details" : "Profile Details"}
            </h3>
            <p className="text-xs text-[#5F6368]">
              {profile.name} · {vendor.vendorCode}
            </p>
          </div>

          {!readOnly && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              {!editingProfile && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={startEditing}
                  className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Pencil className="mr-1.5 size-3" />
                  Edit Profile
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleExportExcelCsv}
                className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
              >
                <Download className="mr-1.5 size-3" />
                Export Excel (.csv)
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className={
                  viewMode === "admin"
                    ? "h-8 rounded-full bg-[#6D28D9] px-3.5 text-xs font-medium text-white hover:bg-[#5B21B6] cursor-pointer"
                    : "h-8 rounded-full bg-[#1A73E8] px-3.5 text-xs font-medium text-white hover:bg-[#1765CC] cursor-pointer"
                }
              >
                <Upload className="mr-1.5 size-3" />
                Import Excel / CSV
              </Button>
            </div>
          )}
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-[#5F6368]">Name</Label>
                <Input
                  value={draftProfile.name}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, name: e.target.value })
                  }
                  className="h-9 text-xs"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-[#5F6368]">Contact</Label>
                <Input
                  value={draftProfile.contact}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, contact: e.target.value })
                  }
                  className="h-9 text-xs"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-[#5F6368]">Mail</Label>
                <Input
                  type="email"
                  value={draftProfile.mail}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, mail: e.target.value })
                  }
                  className="h-9 text-xs"
                  required
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-[11px] text-[#5F6368]">Bank Details</Label>
                <Input
                  value={draftProfile.bankDetails}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, bankDetails: e.target.value })
                  }
                  className="h-9 font-mono text-xs"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-[#5F6368]">SWIFT Number</Label>
                <Input
                  value={draftProfile.swiftNumber}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, swiftNumber: e.target.value })
                  }
                  className="h-9 font-mono text-xs"
                  required
                />
              </div>
            </div>

            {viewMode === "admin" && (
              <div className="border-t border-[#E8EAED] pt-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  Distributor Details
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[#5F6368]">Dist Name</Label>
                    <Input
                      value={draftProfile.distName}
                      onChange={(e) =>
                        setDraftProfile({ ...draftProfile, distName: e.target.value })
                      }
                      placeholder="Optional distributor name"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[#5F6368]">Dist Contact</Label>
                    <Input
                      value={draftProfile.distContact}
                      onChange={(e) =>
                        setDraftProfile({
                          ...draftProfile,
                          distContact: e.target.value,
                        })
                      }
                      placeholder="Optional phone"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                    <Label className="text-[11px] text-[#5F6368]">
                      Dist Bank Details
                    </Label>
                    <Input
                      value={draftProfile.distBankDetails}
                      onChange={(e) =>
                        setDraftProfile({
                          ...draftProfile,
                          distBankDetails: e.target.value,
                        })
                      }
                      placeholder="Bank & IBAN"
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditingProfile(false)}
                className="h-8 rounded-full border-[#DADCE0] px-3.5 text-xs cursor-pointer"
              >
                <X className="mr-1 size-3" />
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 rounded-full bg-[#1A73E8] px-4 text-xs text-white hover:bg-[#1765CC] cursor-pointer"
              >
                <Check className="mr-1 size-3" />
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-5">
            {/* Primary Vendor Fields */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              <div>
                <p className="text-[11px] text-[#5F6368]">Name</p>
                <p className="mt-0.5 font-semibold text-[#1F1F1F]">{profile.name}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#5F6368]">Contact</p>
                <p className="mt-0.5 font-medium text-[#1F1F1F]">{profile.contact}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#5F6368]">Mail</p>
                <p className="mt-0.5 font-medium text-[#1F1F1F] break-all">
                  {profile.mail}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] text-[#5F6368]">Bank Details</p>
                <p className="mt-0.5 font-mono text-[11px] font-medium text-[#1F1F1F]">
                  {profile.bankDetails}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5F6368]">SWIFT Number</p>
                <p className="mt-0.5 font-mono font-semibold text-[#1F1F1F]">
                  {profile.swiftNumber}
                </p>
              </div>
            </div>

            {/* Distributor Fields (Admin View Only) */}
            {viewMode === "admin" && (
              <div className="border-t border-[#E8EAED] pt-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  Distributor Details
                </p>
                {profile.distName || profile.distBankDetails || profile.distContact ? (
                  <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3 text-xs">
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Dist Name</p>
                      <p className="mt-0.5 font-semibold text-[#1F1F1F]">
                        {profile.distName || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Dist Bank Details</p>
                      <p className="mt-0.5 font-mono text-[11px] font-medium text-[#1F1F1F]">
                        {profile.distBankDetails || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Dist Contact</p>
                      <p className="mt-0.5 font-medium text-[#1F1F1F]">
                        {profile.distContact || "—"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#5F6368]">
                    No distributor assigned — direct vendor payout only.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {notice && <SuccessBanner title="Updated" description={notice} />}
      {importError && (
        <div className="rounded-xl border border-[#F6AEA9] bg-[#FCE8E6] px-4 py-3 text-xs text-[#C5221F]">
          {importError}
        </div>
      )}

      {/* Commission & Payment Records Table */}
      <div className="crm-card overflow-hidden rounded-xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] px-5 py-3.5">
          <div>
            <h4 className="text-sm font-semibold text-[#1F1F1F]">
              Commission &amp; Payment Records
            </h4>
            <p className="text-xs text-[#5F6368]">
              {rows.length} entries · Total Pay ${totalPaySum.toLocaleString()} ·{" "}
              {viewMode === "admin"
                ? `Direct $${directSum.toLocaleString()} · Distributed $${distributedSum.toLocaleString()}`
                : `Commission $${directSum.toLocaleString()}`}
            </p>
          </div>

          {!readOnly && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setAddingRow((prev) => !prev)}
              className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
            >
              <Plus className="mr-1 size-3.5" />
              Add Row
            </Button>
          )}
        </div>

        {addingRow && !readOnly && (
          <form
            onSubmit={handleAddRow}
            className="grid grid-cols-1 gap-3 border-b border-[#E8EAED] bg-[#F8F9FA] p-4 sm:grid-cols-3 lg:grid-cols-7 items-end"
          >
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-[11px]">University</Label>
              <Input
                value={newUni}
                onChange={(e) => setNewUni(e.target.value)}
                placeholder="e.g. Lund University"
                className="h-8 bg-white text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Date of Pay</Label>
              <Input
                value={newDatePay}
                onChange={(e) => setNewDatePay(e.target.value)}
                className="h-8 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Second Pay</Label>
              <Input
                value={newSecondPay}
                onChange={(e) => setNewSecondPay(e.target.value)}
                className="h-8 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Total Pay ($)</Label>
              <Input
                type="number"
                value={newTotalPay}
                onChange={(e) => setNewTotalPay(e.target.value)}
                placeholder="15000"
                className="h-8 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Invoice</Label>
              <Input
                value={newInvoice}
                onChange={(e) => setNewInvoice(e.target.value)}
                placeholder="INV-2026-091"
                className="h-8 bg-white text-xs"
                required
              />
            </div>
            <div className="flex gap-2">
              <div className="space-y-1 flex-1">
                <Label className="text-[11px]">
                  {viewMode === "admin" ? "Direct ($)" : "Commission ($)"}
                </Label>
                <Input
                  type="number"
                  value={newDirect}
                  onChange={(e) => setNewDirect(e.target.value)}
                  placeholder="900"
                  className="h-8 bg-white text-xs"
                />
              </div>
              {viewMode === "admin" && (
                <div className="space-y-1 flex-1">
                  <Label className="text-[11px]">Dist. ($)</Label>
                  <Input
                    type="number"
                    value={newDistributed}
                    onChange={(e) => setNewDistributed(e.target.value)}
                    placeholder="100"
                    className="h-8 bg-white text-xs"
                  />
                </div>
              )}
              <Button
                type="submit"
                className="h-8 self-end rounded-lg bg-[#1A73E8] px-3 text-xs text-white hover:bg-[#1765CC] cursor-pointer"
              >
                Save
              </Button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">University</th>
                <th className="px-4 py-3">Date of Pay</th>
                <th className="px-4 py-3">Second Pay</th>
                <th className="px-4 py-3 text-right">Total Pay</th>
                <th className="px-4 py-3">Invoice</th>
                {viewMode === "admin" ? (
                  <>
                    <th className="px-4 py-3 text-right">Direct</th>
                    <th className="px-4 py-3 text-right">Distributed</th>
                  </>
                ) : (
                  <th className="px-4 py-3 text-right">Commission</th>
                )}
                {!readOnly && <th className="px-3 py-3 text-right"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F4]">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#F8F9FA]/80">
                  <td className="px-4 py-3 font-mono text-[#5F6368]">{row.sno}</td>
                  <td className="px-4 py-3 font-semibold text-[#1F1F1F]">
                    {row.university}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#5F6368]">
                    {row.dateOfPay}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#5F6368]">
                    {row.secondPay}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-[#1F1F1F]">
                    ${row.totalPay.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#1967D2]">{row.invoice}</td>
                  {viewMode === "admin" ? (
                    <>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-[#137333]">
                        ${row.directCommission.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-[#B06000]">
                        ${row.distributedCommission.toLocaleString()}
                      </td>
                    </>
                  ) : (
                    <td className="px-4 py-3 text-right font-mono font-semibold text-[#137333]">
                      ${row.commission.toLocaleString()}
                    </td>
                  )}
                  {!readOnly && (
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        aria-label="Delete row"
                        onClick={() => handleRemoveRow(row.id)}
                        className="rounded-lg p-1 text-[#5F6368] hover:bg-[#FCE8E6] hover:text-[#C5221F] cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
