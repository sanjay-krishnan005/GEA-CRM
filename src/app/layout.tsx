import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Roboto } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider } from "@/features/authentication/role-context";
import { CrmStoreProvider } from "@/features/crm-store/crm-store";
import { FloatingGchatPopup } from "@/components/common/floating-gchat-popup";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GEA-SK CRM — Global Education Alliance",
    template: "%s | GEA-SK CRM",
  },
  description:
    "Unified Global Education Alliance platform for partners, operations, universities, and administration.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} ${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#E5ECF4] text-[#0F172A] selection:bg-[#E8F0FE] selection:text-[#1A73E8]">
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
