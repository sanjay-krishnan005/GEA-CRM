import React from "react";
import { AlertCircle, CheckCircle2, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

export function LoadingState({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn("crm-card rounded-2xl p-5 space-y-3", className)}>
      <Skeleton className="h-5 w-44 rounded-lg bg-[#EAEAE8]" />
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} className="h-11 w-full rounded-xl bg-[#F3F3F1]" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "crm-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-2xl bg-[#F2F2F0] text-[#777777]">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#171717]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#777777]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load view",
  description = "An unexpected issue interrupted this preview. Retry to restore the module.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-[#F5CACA] bg-[#FCE8E8]/60 px-6 py-10 text-center",
        className
      )}
    >
      <AlertCircle className="size-6 text-[#B42318]" />
      <h3 className="mt-3 text-sm font-semibold text-[#B42318]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[#7F231C]">{description}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4 rounded-xl border-[#E8E8E6] bg-white"
        >
          <RefreshCw className="mr-1.5 size-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function SuccessBanner({
  title,
  description,
  className,
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-[#BEE5C9] bg-[#DDF3E3] px-4 py-3 text-[#237A43]",
        className
      )}
    >
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-0.5">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs opacity-90">{description}</p>
      </div>
    </div>
  );
}
