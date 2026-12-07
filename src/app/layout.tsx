import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider } from "@/features/authentication/role-context";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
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
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F2F2F0] text-[#171717] selection:bg-[#171717] selection:text-white">
        <TooltipProvider>
          <RoleProvider>{children}</RoleProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
