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
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-[26px]">
            {title}
          </h1>
          {badgeText && (
            <span className="inline-flex items-center rounded-full border border-[#E8E8E6] bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#555553]">
              {badgeText}
            </span>
          )}
        </div>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-[#777777]">
            {description}
          </p>
        )}
        {confidentialityNote && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315FB8]">
            <Lock className="size-3.5" />
            {confidentialityNote}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
