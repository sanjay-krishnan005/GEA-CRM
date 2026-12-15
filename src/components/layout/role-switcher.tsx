"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftRight, Check, Shield } from "lucide-react";
import { ROLE_METADATA, ROLE_ORDER } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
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
  const { activeRole, setActiveRole } = useRoleContext();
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
          "inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#E8E8E6] bg-white/90 px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-[#171717] shadow-xs transition-colors hover:bg-[#F7F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/20 cursor-pointer",
          compact && "px-2"
        )}
      >
        <ArrowLeftRight className="hidden sm:inline size-3.5 shrink-0 text-[#777777]" />
        <span className="hidden md:inline text-[#777777]">Preview:</span>
        <span className="max-w-[74px] sm:max-w-none truncate font-semibold whitespace-nowrap">
          {currentMeta.shortLabel}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            <Shield className="size-3" />
            Phase 1 Role Preview
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {ROLE_ORDER.map((roleKey) => {
            const meta = ROLE_METADATA[roleKey];
            const isSelected = roleKey === activeRole;
            return (
              <DropdownMenuItem
                key={roleKey}
                onClick={() => handleSelectRole(roleKey)}
                className="flex items-center justify-between rounded-xl px-2.5 py-2 cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#171717]">
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-[#777777]">
                    {meta.badgeText}
                  </span>
                </div>
                {isSelected && <Check className="size-3.5 text-[#237A43]" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
