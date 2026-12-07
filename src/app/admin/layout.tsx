import React from "react";
import { CrmShell } from "@/components/layout/crm-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <CrmShell>{children}</CrmShell>;
}
