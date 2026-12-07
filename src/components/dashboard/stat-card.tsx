import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  tone?: "neutral" | "info" | "success" | "warning";
  className?: string;
}

const TONE_ICON_STYLES = {
  neutral: "bg-[#F2F2F0] text-[#171717]",
  info: "bg-[#E6EEFF] text-[#315FB8]",
  success: "bg-[#DDF3E3] text-[#237A43]",
  warning: "bg-[#FFF0D6] text-[#9A6819]",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "neutral",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "crm-card rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(23,23,23,0.06)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium tracking-wide text-[#777777]">
          {title}
        </span>
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            TONE_ICON_STYLES[tone]
          )}
        >
          <Icon className="size-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-[#171717] tabular-nums">
          {value}
        </p>
      </div>
      <p className="mt-1.5 text-xs text-[#777777]">{subtitle}</p>
    </div>
  );
}
