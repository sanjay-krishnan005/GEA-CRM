"use client";

import React, { useState } from "react";
import { ProfileView } from "@/features/users/profile-view";
import { ReadMasterListPanel } from "@/features/users/read-master-manager";
import { cn } from "cn";

export function AdminSettingsWorkspace() {
  const [tab, setTab] = useState<"ledger" | "read-masters">("ledger");

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-full border border-[#E8EAED] bg-white p-1">
        <button
          type="button"
          onClick={() => setTab("ledger")}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            tab === "ledger"
              ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
              : "text-[#5F6368] hover:text-[#1F1F1F]"
          )}
        >
          Profile &amp; Commissions
        </button>
        <button
          type="button"
          onClick={() => setTab("read-masters")}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            tab === "read-masters"
              ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
              : "text-[#5F6368] hover:text-[#1F1F1F]"
          )}
        >
          Read Master Access
        </button>
      </div>

      {tab === "ledger" ? (
        <ProfileView role="master_admin" title="Admin Profile & Commissions" />
      ) : (
        <ReadMasterListPanel />
      )}
    </div>
  );
}
