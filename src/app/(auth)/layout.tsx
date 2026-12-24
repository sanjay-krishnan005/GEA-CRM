import React from "react";
import { BrandLogo } from "@/components/common/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-6 py-6">
        <BrandLogo href="/login" />
        <span className="rounded-md border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#6B7280]">
          Global Education Alliance
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        {children}
      </main>
    </div>
  );
}
