import { APPLICATION_STATUS_STYLES } from "@/config/roles";
import { cn } from "cn";
import type {
  ApplicationStatus,
  DocumentReviewStatus,
  PaymentStatus,
} from "@/types/crm";

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  const style = APPLICATION_STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium tracking-tight whitespace-nowrap",
        style.bgClass,
        style.textClass,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dotClass)} />
      {style.label}
    </span>
  );
}

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  Pending: "bg-[#EFEFED] text-[#555553]",
  Recorded: "bg-[#E6EEFF] text-[#315FB8]",
  Verified: "bg-[#DDF3E3] text-[#237A43]",
  Discrepancy: "bg-[#FCE8E8] text-[#B42318]",
};

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        PAYMENT_STYLES[status],
        className
      )}
    >
      {status}
    </span>
  );
}

const DOCUMENT_STYLES: Record<DocumentReviewStatus, string> = {
  "Pending Redaction": "bg-[#FFF0D6] text-[#9A6819]",
  "Ready for Verification": "bg-[#E6EEFF] text-[#315FB8]",
  Verified: "bg-[#DDF3E3] text-[#237A43]",
  "Correction Required": "bg-[#FCE8E8] text-[#B42318]",
};

export function DocumentStatusBadge({
  status,
  className,
}: {
  status: DocumentReviewStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        DOCUMENT_STYLES[status],
        className
      )}
    >
      {status}
    </span>
  );
}

export function NeutralToneBadge({
  label,
  tone = "neutral",
  className,
}: {
  label: string;
  tone?: "neutral" | "success" | "warning" | "info" | "danger";
  className?: string;
}) {
  const toneClass = {
    neutral: "bg-[#EFEFED] text-[#555553]",
    success: "bg-[#DDF3E3] text-[#237A43]",
    warning: "bg-[#FFF0D6] text-[#9A6819]",
    info: "bg-[#E6EEFF] text-[#315FB8]",
    danger: "bg-[#FCE8E8] text-[#B42318]",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneClass,
        className
      )}
    >
      {label}
    </span>
  );
}
