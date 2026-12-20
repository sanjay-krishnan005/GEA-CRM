import type { Metadata } from "next";
import { UniversityOffersPortal } from "@/features/university-portal/university-offers";

export const metadata: Metadata = { title: "Offers and Admission" };

export default function UniversityOffersPage() {
  return <UniversityOffersPortal />;
}
