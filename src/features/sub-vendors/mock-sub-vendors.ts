import type { SubVendorAccount } from "@/types/crm";

export const MOCK_SUB_VENDORS: SubVendorAccount[] = [
  {
    id: "sub-01",
    parentVendorId: "vnd-001",
    fullName: "Priya Nair",
    email: "p.nair@nordicprecision.io",
    department: "Compliance & Regulatory",
    assignedApplicationsCount: 2,
    status: "Active",
    createdAt: "2026-09-18T10:15:00Z",
  },
  {
    id: "sub-02",
    parentVendorId: "vnd-001",
    fullName: "Jonas Bergstrom",
    email: "j.bergstrom@nordicprecision.io",
    department: "Treasury & Tax Filings",
    assignedApplicationsCount: 1,
    status: "Active",
    createdAt: "2026-10-04T13:45:00Z",
  },
  {
    id: "sub-03",
    parentVendorId: "vnd-003",
    fullName: "Lina Cho",
    email: "l.cho@aureliasemi.com",
    department: "Export Controls",
    assignedApplicationsCount: 1,
    status: "Invited",
    createdAt: "2026-11-28T08:00:00Z",
  },
];
