"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ROLE_METADATA } from "@/config/roles";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { UserProfile, UserRole } from "@/types/crm";

interface RoleContextValue {
  activeRole: UserRole;
  activeUser: UserProfile;
  partnerId: string | null;
  universityId: string | null;
  isLiveAuth: boolean;
  isAuthLoading: boolean;
  setActiveRole: (role: UserRole) => void;
  refreshAuth: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRoleState] = useState<UserRole>("master_admin");
  const [liveProfile, setLiveProfile] = useState<UserProfile | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [universityId, setUniversityId] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(() =>
    isSupabaseConfigured()
  );
  const inFlightAuthRef = React.useRef<Promise<UserProfile | null> | null>(null);

  const isLiveAuth = isSupabaseConfigured();

  const refreshAuth = useCallback(async (): Promise<UserProfile | null> => {
    if (!isSupabaseConfigured()) {
      setIsAuthLoading(false);
      return null;
    }

    if (inFlightAuthRef.current) {
      return inFlightAuthRef.current;
    }

    const reqPromise = (async (): Promise<UserProfile | null> => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) {
          setLiveProfile(null);
          setPartnerId(null);
          setUniversityId(null);
          return null;
        }
        if (!res.ok) {
          return null;
        }
        const data = await res.json();
        if (data?.user) {
          const u = data.user as {
            userId: string;
            email: string;
            fullName: string;
            role: UserRole;
            partnerId: string | null;
            universityId: string | null;
            organizationName: string | null;
            avatarInitials: string;
          };
          const profileObj: UserProfile = {
            id: u.userId,
            fullName: u.fullName,
            email: u.email,
            role: u.role,
            organizationName:
              u.organizationName ??
              ROLE_METADATA[u.role].defaultUser.organizationName,
            avatarInitials: u.avatarInitials,
            status: "Active",
            lastActiveAt: new Date().toISOString(),
          };
          setActiveRoleState(u.role);
          setPartnerId(u.partnerId);
          setUniversityId(u.universityId);
          setLiveProfile(profileObj);
          return profileObj;
        }
        return null;
      } catch {
        return null;
      } finally {
        inFlightAuthRef.current = null;
        setIsAuthLoading(false);
      }
    })();

    inFlightAuthRef.current = reqPromise;
    return reqPromise;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshAuth();
    }, 0);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return () => window.clearTimeout(timer);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setLiveProfile(null);
        setPartnerId(null);
        setUniversityId(null);
        setIsAuthLoading(false);
        return;
      }
      if (event === "SIGNED_IN") {
        void refreshAuth();
      }
    });

    return () => {
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [refreshAuth]);

  const setActiveRole = useCallback(
    (role: UserRole) => {
      if (isLiveAuth && liveProfile) return;
      setActiveRoleState(role);
    },
    [isLiveAuth, liveProfile]
  );

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setLiveProfile(null);
    setPartnerId(null);
    setUniversityId(null);
  }, []);

  const value = useMemo<RoleContextValue>(() => {
    const meta = ROLE_METADATA[activeRole];
    const fallbackUser: UserProfile = isLiveAuth
      ? {
          id: "",
          fullName: "",
          email: "",
          role: activeRole,
          organizationName: meta.label,
          avatarInitials: "GE",
          status: "Active",
          lastActiveAt: "",
        }
      : meta.defaultUser;
    return {
      activeRole,
      activeUser: liveProfile ?? fallbackUser,
      partnerId,
      universityId,
      isLiveAuth: isLiveAuth && Boolean(liveProfile),
      isAuthLoading,
      setActiveRole,
      refreshAuth,
      signOut,
    };
  }, [
    activeRole,
    liveProfile,
    partnerId,
    universityId,
    isLiveAuth,
    isAuthLoading,
    setActiveRole,
    refreshAuth,
    signOut,
  ]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRoleContext(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRoleContext must be used inside RoleProvider");
  }
  return ctx;
}
