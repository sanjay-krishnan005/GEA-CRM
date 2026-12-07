import React from "react";
import { AlertCircle, Check, Circle } from "lucide-react";
import type { ApplicationStatus, UserRole } from "@/types/crm";
import { cn } from "cn";

export function getNextRequiredAction(
  status: ApplicationStatus,
  role: UserRole,
  hasReviewer = true
): string {
  if (role === "master_admin") {
    switch (status) {
      case "Draft":
        return "Waiting for vendor to finish and submit";
      case "Submitted":
        return hasReviewer
          ? "Ready for verification review"
          : "Assign a verification reviewer";
      case "Under Review":
        return "Verification reviewer is evaluating";
      case "Awaiting Clarification":
        return "Waiting for vendor response";
      case "Approved":
        return "Completed — approved";
      case "Rejected":
        return "Completed — rejected";
    }
  }

  if (role === "vendor") {
    switch (status) {
      case "Draft":
        return "Finish form and submit application";
      case "Submitted":
        return "Waiting for reviewer assignment";
      case "Under Review":
        return "Wait for verification decision";
      case "Awaiting Clarification":
        return "Answer question and upload updated file";
      case "Approved":
        return "No action needed — approved";
      case "Rejected":
        return "Review decision notes or contact support";
    }
  }

  if (role === "sub_vendor") {
    switch (status) {
      case "Draft":
        return "Complete assigned fields";
      case "Submitted":
      case "Under Review":
        return "Submitted — waiting on review";
      case "Awaiting Clarification":
        return "Upload corrected document version";
      case "Approved":
        return "Completed — approved";
      case "Rejected":
        return "Check notes with parent vendor";
    }
  }

  // c_verification
  switch (status) {
    case "Submitted":
    case "Under Review":
      return "Start step-by-step review";
    case "Awaiting Clarification":
      return "Waiting for applicant update";
    case "Approved":
      return "Decision recorded — approved";
    case "Rejected":
      return "Decision recorded — rejected";
    default:
      return "Pending";
  }
}

const PROGRESSION_STEPS = [
  "Draft",
  "Submitted",
  "Under Review",
  "Decision",
] as const;

export function StatusProgressionBar({
  status,
  compact = false,
}: {
  status: ApplicationStatus;
  compact?: boolean;
}) {
  const currentIndex =
    status === "Draft"
      ? 0
      : status === "Submitted"
        ? 1
        : status === "Under Review" || status === "Awaiting Clarification"
          ? 2
          : 3;

  const finalLabel =
    status === "Approved"
      ? "Approved"
      : status === "Rejected"
        ? "Rejected"
        : "Approved / Rejected";

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-1.5">
        {PROGRESSION_STEPS.map((step, index) => {
          const isCompleted =
            index < currentIndex ||
            (index === 3 && (status === "Approved" || status === "Rejected"));
          const isActive = index === currentIndex && status !== "Approved" && status !== "Rejected";
          const isRejectedFinal = index === 3 && status === "Rejected";
          const isApprovedFinal = index === 3 && status === "Approved";
          const isClarification =
            index === 2 && status === "Awaiting Clarification";

          const label = index === 3 ? finalLabel : step;

          return (
            <React.Fragment key={step}>
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                    isApprovedFinal && "bg-[#DDF3E3] text-[#237A43]",
                    isRejectedFinal && "bg-[#FCE8E8] text-[#B42318]",
                    isClarification && "bg-[#FFF0D6] text-[#9A6819]",
                    !isApprovedFinal &&
                      !isRejectedFinal &&
                      !isClarification &&
                      isCompleted &&
                      "bg-[#171717] text-white",
                    !isApprovedFinal &&
                      !isRejectedFinal &&
                      !isClarification &&
                      isActive &&
                      "bg-[#E6EEFF] text-[#315FB8] ring-1 ring-[#315FB8]/40",
                    !isCompleted &&
                      !isActive &&
                      !isApprovedFinal &&
                      !isRejectedFinal &&
                      !isClarification &&
                      "bg-[#EFEFED] text-[#888885]"
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-3" />
                  ) : isClarification ? (
                    <AlertCircle className="size-3" />
                  ) : (
                    <Circle className="size-2 fill-current" />
                  )}
                </span>
                {!compact && (
                  <span
                    className={cn(
                      "text-[11px] font-medium truncate sm:whitespace-nowrap",
                      isCompleted || isActive || isApprovedFinal || isRejectedFinal
                        ? "text-[#171717]"
                        : "text-[#888885]"
                    )}
                  >
                    {label}
                  </span>
                )}
              </div>
              {index < PROGRESSION_STEPS.length - 1 && (
                <div
                  className={cn(
                    "hidden sm:block h-px flex-1 min-w-3",
                    index < currentIndex ? "bg-[#171717]" : "bg-[#E8E8E6]"
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {status === "Awaiting Clarification" && (
        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9A6819]">
          <AlertCircle className="size-3" />
          Action Required — clarification requested before final decision
        </p>
      )}
    </div>
  );
}
