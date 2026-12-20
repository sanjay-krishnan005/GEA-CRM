import React from "react";
import { OperationShell } from "@/components/layout/operation-shell";

export default function OperationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OperationShell>{children}</OperationShell>;
}
