import React from "react";
import { MasterShell } from "@/components/layout/master-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <MasterShell>{children}</MasterShell>;
}
