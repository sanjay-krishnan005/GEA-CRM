"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { inferRoleFromPathname } from "@/config/navigation";
import { useRoleContext } from "@/features/authentication/role-context";
import { TopNavbar } from "@/components/layout/top-navbar";

export function CrmShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeRole, setActiveRole } = useRoleContext();

  useEffect(() => {
    const inferred = inferRoleFromPathname(pathname);
    if (inferred && inferred !== activeRole) {
      setActiveRole(inferred);
    }
  }, [pathname, activeRole, setActiveRole]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F2F0] text-[#171717]">
      <TopNavbar />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
