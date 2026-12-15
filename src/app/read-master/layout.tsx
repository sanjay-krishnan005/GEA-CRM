import { CrmShell } from "@/components/layout/crm-shell";

export default function ReadMasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CrmShell>{children}</CrmShell>;
}
