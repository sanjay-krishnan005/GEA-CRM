"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_LOGIN_HISTORY,
  INITIAL_STUDENT_APPLICATIONS,
  INITIAL_VENDOR_CONVERSATIONS,
  INITIAL_VENDOR_PROFILE,
  type StudentApplicationRecord,
  type VendorConversationThread,
  type VendorLoginEntry,
  type VendorPortalProfile,
} from "@/features/vendor-portal/mock-vendor-data";

const STORAGE_KEY = "gea_sk_vendor_portal_v2";

interface PersistedVendorState {
  profile?: VendorPortalProfile;
  applications?: StudentApplicationRecord[];
  conversations?: VendorConversationThread[];
}

interface VendorPortalContextValue {
  profile: VendorPortalProfile;
  updateProfile: (patch: Partial<VendorPortalProfile>) => void;
  applications: StudentApplicationRecord[];
  addApplication: (
    payload: Omit<StudentApplicationRecord, "id" | "appRef" | "createdAt" | "updatedAt">
  ) => StudentApplicationRecord;
  conversations: VendorConversationThread[];
  startConversation: (input: {
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
  }) => VendorConversationThread;
  replyToConversation: (threadId: string, body: string) => void;
  loginHistory: VendorLoginEntry[];
}

const VendorPortalContext = createContext<VendorPortalContextValue | null>(null);

export function VendorPortalProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<VendorPortalProfile>(INITIAL_VENDOR_PROFILE);
  const [applications, setApplications] = useState<StudentApplicationRecord[]>(
    INITIAL_STUDENT_APPLICATIONS
  );
  const [conversations, setConversations] = useState<VendorConversationThread[]>(
    INITIAL_VENDOR_CONVERSATIONS
  );
  const [loginHistory] = useState<VendorLoginEntry[]>(INITIAL_LOGIN_HISTORY);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedVendorState;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (parsed.profile) setProfile(parsed.profile);
      if (Array.isArray(parsed.applications) && parsed.applications.length > 0) {
        setApplications(parsed.applications);
      }
      if (Array.isArray(parsed.conversations) && parsed.conversations.length > 0) {
        setConversations(parsed.conversations);
      }
    } catch {
      // Ignore storage errors cleanly
    }
  }, []);

  function persist(next: PersistedVendorState) {
    try {
      const currentRaw = window.localStorage.getItem(STORAGE_KEY);
      const current = currentRaw
        ? (JSON.parse(currentRaw) as PersistedVendorState)
        : {};
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...current, ...next })
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }

  function updateProfile(patch: Partial<VendorPortalProfile>) {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      persist({ profile: next });
      return next;
    });
  }

  function addApplication(
    payload: Omit<StudentApplicationRecord, "id" | "appRef" | "createdAt" | "updatedAt">
  ): StudentApplicationRecord {
    const nextNum = applications.length + 1;
    const padded = String(nextNum).padStart(4, "0");
    const nowIso = new Date().toISOString();
    const created: StudentApplicationRecord = {
      ...payload,
      id: `app-${Date.now()}`,
      appRef: `APP-2026-${padded}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setApplications((prev) => {
      const next = [created, ...prev];
      persist({ applications: next });
      return next;
    });
    return created;
  }

  function startConversation({
    recipient,
    subject,
    message,
    attachmentName,
  }: {
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
  }): VendorConversationThread {
    const nowLabel = "Just now";
    const thread: VendorConversationThread = {
      id: `conv-${Date.now()}`,
      recipient,
      subject,
      updatedAt: nowLabel,
      unread: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: profile.vendorName,
          senderRole: "vendor",
          body: message,
          sentAt: nowLabel,
          attachmentName,
        },
      ],
    };
    setConversations((prev) => {
      const next = [thread, ...prev];
      persist({ conversations: next });
      return next;
    });
    return thread;
  }

  function replyToConversation(threadId: string, body: string) {
    if (!body.trim()) return;
    setConversations((prev) => {
      const next = prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              updatedAt: "Just now",
              unread: false,
              messages: [
                ...thread.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderName: profile.vendorName,
                  senderRole: "vendor" as const,
                  body: body.trim(),
                  sentAt: "Just now",
                },
              ],
            }
          : thread
      );
      persist({ conversations: next });
      return next;
    });
  }

  return (
    <VendorPortalContext.Provider
      value={{
        profile,
        updateProfile,
        applications,
        addApplication,
        conversations,
        startConversation,
        replyToConversation,
        loginHistory,
      }}
    >
      {children}
    </VendorPortalContext.Provider>
  );
}

export function useVendorPortal() {
  const ctx = useContext(VendorPortalContext);
  if (!ctx) {
    throw new Error("useVendorPortal must be used inside VendorPortalProvider");
  }
  return ctx;
}
