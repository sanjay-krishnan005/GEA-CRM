"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftRight, Check, Shield } from "lucide-react";
import { ROLE_METADATA, ROLE_ORDER } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import { isDemoModeEnabled } from "@/lib/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserRole } from "@/types/crm";
import { cn } from "cn";

export function RoleSwitcher({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { activeRole, setActiveRole, isLiveAuth } = useRoleContext();

  // Hide preview role switcher in authenticated production sessions
  if (!isDemoModeEnabled() || isLiveAuth) {
    return null;
  }

  const currentMeta = ROLE_METADATA[activeRole];

  function handleSelectRole(role: UserRole) {
    setActiveRole(role);
    router.push(ROLE_METADATA[role].dashboardPath);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Switch preview role"
        className={cn(
          "inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#E5E7EB] bg-white px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]/20 cursor-pointer",
          compact && "px-2"
        )}
      >
        <ArrowLeftRight className="hidden sm:inline size-3.5 shrink-0 text-[#6B7280]" />
        <span className="hidden md:inline text-[#6B7280]">Preview:</span>
        <span className="max-w-[74px] sm:max-w-none truncate font-semibold whitespace-nowrap">
          {currentMeta.shortLabel}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            <Shield className="size-3" />
            Demo Role Preview
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {ROLE_ORDER.map((roleKey) => {
            const meta = ROLE_METADATA[roleKey];
            const isSelected = roleKey === activeRole;
            return (
              <DropdownMenuItem
                key={roleKey}
                onClick={() => handleSelectRole(roleKey)}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#111827]">
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-[#6B7280]">
                    {meta.badgeText}
                  </span>
                </div>
                {isSelected && <Check className="size-3.5 text-[#137333]" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
