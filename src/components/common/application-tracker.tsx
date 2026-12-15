import React from "react";
import { Building2, GraduationCap, Handshake } from "lucide-react";
import type { ApplicationStatus, ApplicationType, UserRole } from "@/types/crm";
import { cn } from "cn";

export function ApplicationTypeIcon({
  type,
  className = "size-3.5 text-[#777777]",
}: {
  type: ApplicationType;
  className?: string;
}) {
  if (type === "Student Dossier") {
    return <GraduationCap className={className} />;
  }
  if (type === "B2B Partner Case") {
    return <Handshake className={className} />;
  }
  return <Building2 className={className} />;
}

export function getNextRequiredAction(
  status: ApplicationStatus,
  role: UserRole,
  hasReviewer = true
): string {
  if (role === "master_admin") {
    switch (status) {
      case "Draft":
        return "Draft";
      case "Submitted":
        return hasReviewer ? "In queue" : "Assign reviewer";
      case "Under Review":
        return "Reviewing";
      case "Awaiting Clarification":
        return "Waiting vendor";
      case "Approved":
        return "Approved";
      case "Rejected":
        return "Rejected";
    }
  }

  if (role === "vendor") {
    switch (status) {
      case "Draft":
        return "Finish draft";
      case "Submitted":
        return "Queued";
      case "Under Review":
        return "Reviewing";
      case "Awaiting Clarification":
        return "Reply needed";
      case "Approved":
        return "Done";
      case "Rejected":
        return "Closed";
    }
  }

  if (role === "read_master") {
    switch (status) {
      case "Draft":
        return "Vendor draft";
      case "Submitted":
        return "Awaiting assignment";
      case "Under Review":
        return "In verification";
      case "Awaiting Clarification":
        return "Vendor clarifying";
      case "Approved":
        return "Approved";
      case "Rejected":
        return "Rejected";
    }
  }

  switch (status) {
    case "Submitted":
    case "Under Review":
      return "Start review";
    case "Awaiting Clarification":
      return "Waiting reply";
    case "Approved":
      return "Approved";
    case "Rejected":
      return "Rejected";
    default:
      return "Pending";
  }
}

export function StatusProgressionBar({
  status,
  className,
}: {
  status: ApplicationStatus;
  compact?: boolean;
  className?: string;
}) {
  const filledCount =
    status === "Draft"
      ? 1
      : status === "Submitted"
        ? 2
        : status === "Under Review" || status === "Awaiting Clarification"
          ? 3
          : 4;

  const activeColor =
    status === "Approved"
      ? "bg-[#237A43]"
      : status === "Rejected"
        ? "bg-[#B42318]"
        : status === "Awaiting Clarification"
          ? "bg-[#9A6819]"
          : status === "Submitted" || status === "Under Review"
            ? "bg-[#315FB8]"
            : "bg-[#171717]";

  return (
    <div
      aria-label={`Progress: ${status}`}
      className={cn("grid w-full max-w-[140px] grid-cols-4 gap-1", className)}
    >
      {[1, 2, 3, 4].map((segment) => (
        <span
          key={segment}
          className={cn(
            "h-1.5 rounded-full transition-colors",
            segment <= filledCount ? activeColor : "bg-[#E8E8E6]"
          )}
        />
      ))}
    </div>
  );
}
