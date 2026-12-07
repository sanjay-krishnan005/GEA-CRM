import type { Metadata } from "next";
import { SubVendorCorrectionsView } from "@/features/sub-vendors/sub-vendor-corrections-view";

export const metadata: Metadata = { title: "Corrections Needed" };

export default function SubVendorCorrectionsPage() {
  return <SubVendorCorrectionsView />;
}
