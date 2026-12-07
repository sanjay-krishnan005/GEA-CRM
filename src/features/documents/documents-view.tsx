"use client";

import React, { useState } from "react";
import { Upload } from "lucide-react";
import { MOCK_DOCUMENTS } from "@/features/documents/mock-documents";
import { PageHeader } from "@/components/common/page-header";
import { SuccessBanner } from "@/components/common/state-panels";
import {
  DocumentStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { DataTable, type CrmColumnDef } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateShort } from "@/lib/utils/format";
import type { DocumentItem, UserRole } from "@/types/crm";

export function DocumentsView({ role }: { role: UserRole }) {
  const initialDocs =
    role === "vendor"
      ? MOCK_DOCUMENTS.filter((d) => d.vendorId === "vnd-001")
      : role === "sub_vendor"
        ? MOCK_DOCUMENTS.filter(
            (d) => d.vendorId === "vnd-001" && d.uploadedByRole === "sub_vendor"
          )
        : MOCK_DOCUMENTS;

  const [docs, setDocs] = useState<DocumentItem[]>(initialDocs);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docType, setDocType] = useState("Updated Compliance Certificate");
  const [appId, setAppId] = useState("GEA-2026-000004");
  const [fileName, setFileName] = useState("Updated_Compliance_v3.pdf");
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!docType.trim() || !fileName.trim()) return;
    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      applicationId: appId,
      anonymizedRef: "ANON-8431",
      vendorId: "vnd-001",
      vendorCompanyName: "Nordic Precision Logistics",
      documentType: docType.trim(),
      originalFileName: fileName.trim(),
      version: 3,
      classification: "original",
      reviewStatus: "Pending Redaction",
      uploadedByRole: role === "sub_vendor" ? "sub_vendor" : "vendor",
      uploadedAt: "2026-12-07T10:00:00Z",
      fileSizeLabel: "1.3 MB",
    };
    setDocs((prev) => [newDoc, ...prev]);
    setUploadOpen(false);
    setUploadSuccess(`${fileName.trim()} added as Version 3 for ${appId}.`);
  }

  const columns: CrmColumnDef<DocumentItem>[] = [
    {
      accessorKey: "applicationId",
      header: "Application ID",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
          <p className="text-[11px] text-[#777777]">
            Version {row.original.version} · {row.original.fileSizeLabel}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "documentType",
      header: "Document",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.documentType}
          </p>
          <p className="font-mono text-[11px] text-[#777777]">
            {row.original.originalFileName}
          </p>
        </div>
      ),
    },
    ...(role === "master_admin"
      ? [
          {
            accessorKey: "vendorCompanyName",
            header: "Vendor",
            cell: ({ row }) => (
              <span className="text-xs font-medium text-[#171717]">
                {row.original.vendorCompanyName}
              </span>
            ),
          } satisfies CrmColumnDef<DocumentItem>,
        ]
      : []),
    {
      accessorKey: "classification",
      header: "Review Copy",
      cell: ({ row }) =>
        row.original.redactedFileName ? (
          <NeutralToneBadge label="Prepared for Review" tone="info" />
        ) : (
          <NeutralToneBadge label="Submitted" tone="neutral" />
        ),
    },
    {
      accessorKey: "reviewStatus",
      header: "Status",
      cell: ({ row }) => (
        <DocumentStatusBadge status={row.original.reviewStatus} />
      ),
    },
    {
      accessorKey: "uploadedAt",
      header: "Uploaded",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777]">
          {formatDateShort(row.original.uploadedAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description={
          role === "master_admin"
            ? "View vendor files and verify anonymized copies before sharing with reviewers."
            : "Upload and manage your files. New uploads always keep previous versions safe."
        }
        actions={
          role !== "master_admin" ? (
            <Button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              <Upload className="mr-1.5 size-3.5" />
              Upload Document
            </Button>
          ) : undefined
        }
      />

      {uploadSuccess && (
        <SuccessBanner
          title="Document Added"
          description={uploadSuccess}
        />
      )}

      <DataTable
        title="Uploaded Documents"
        subtitle="Each upload saves a new version without replacing older files"
        data={docs}
        columns={columns}
        searchPlaceholder="Search file or application ID..."
      />

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Upload New Document Version
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Previous versions remain stored so nothing is ever lost.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="doc-app-id" className="text-xs font-medium">
                Application ID
              </Label>
              <select
                id="doc-app-id"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAFA] px-3 text-xs text-[#171717]"
              >
                <option value="GEA-2026-000001">GEA-2026-000001</option>
                <option value="GEA-2026-000004">GEA-2026-000004</option>
                <option value="GEA-2026-000008">GEA-2026-000008</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-type" className="text-xs font-medium">
                Document Name
              </Label>
              <Input
                id="doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-file" className="text-xs font-medium">
                Select File
              </Label>
              <Input
                id="doc-file"
                type="file"
                onChange={(e) => {
                  const chosen = e.target.files?.[0]?.name;
                  if (chosen) setFileName(chosen);
                }}
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-xs"
              />
              <p className="text-[11px] text-[#777777]">
                Selected: <span className="font-mono">{fileName}</span>
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
                className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white cursor-pointer"
              >
                Upload File
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
