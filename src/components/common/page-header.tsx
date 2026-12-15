import React from "react";
import { Lock } from "lucide-react";
import { cn } from "cn";

interface PageHeaderProps {
  title: string;
  description?: string;
  badgeText?: string;
  confidentialityNote?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  badgeText,
  confidentialityNote,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-[#1F1F1F] sm:text-[22px]">
            {title}
          </h1>
          {badgeText && (
            <span className="inline-flex items-center rounded-full border border-[#E8EAED] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#5F6368]">
              {badgeText}
            </span>
          )}
        </div>
        {description && (
          <p className="max-w-2xl text-xs leading-relaxed text-[#5F6368]">
            {description}
          </p>
        )}
        {confidentialityNote && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1967D2]">
            <Lock className="size-3.5" />
            {confidentialityNote}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
