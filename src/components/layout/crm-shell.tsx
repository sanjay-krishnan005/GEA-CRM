"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { inferRoleFromPathname } from "@/config/navigation";
import { useRoleContext } from "@/features/authentication/role-context";
import { LeftSidebar } from "@/components/layout/left-sidebar";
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
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#1F1F1F]">
      <TopNavbar />
      <div className="flex flex-1 min-w-0">
        <LeftSidebar />
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
