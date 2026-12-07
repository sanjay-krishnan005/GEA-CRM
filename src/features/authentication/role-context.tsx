"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { ROLE_METADATA } from "@/config/roles";
import type { UserProfile, UserRole } from "@/types/crm";

interface RoleContextValue {
  activeRole: UserRole;
  activeUser: UserProfile;
  setActiveRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<UserRole>("master_admin");

  const value = useMemo<RoleContextValue>(() => {
    const meta = ROLE_METADATA[activeRole];
    return {
      activeRole,
      activeUser: meta.defaultUser,
      setActiveRole,
    };
  }, [activeRole]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRoleContext(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRoleContext must be used inside RoleProvider");
  }
  return ctx;
}
