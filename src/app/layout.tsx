import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider } from "@/features/authentication/role-context";
import { CrmStoreProvider } from "@/features/crm-store/crm-store";
import { FloatingGchatPopup } from "@/components/common/floating-gchat-popup";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GEA-SK CRM — Vendor Management & Document Verification",
    template: "%s | GEA-SK CRM",
  },
  description:
    "Secure B2B platform for vendor registration, application lifecycle management, payment tracking, and independent document verification.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F9FA] text-[#1F1F1F] selection:bg-[#E8F0FE] selection:text-[#1967D2]">
        <TooltipProvider>
          <RoleProvider>
            <CrmStoreProvider>
              {children}
              <FloatingGchatPopup />
            </CrmStoreProvider>
          </RoleProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
