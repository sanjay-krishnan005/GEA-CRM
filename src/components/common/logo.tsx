import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "cn";

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/login",
  subtitle = "Vendor & Verification CRM",
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 group focus-visible:outline-none",
        className
      )}
    >
      <div className="flex size-7 sm:size-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[#171717] text-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
        <ShieldCheck className="size-3.5 sm:size-4.5" strokeWidth={2.1} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-xs sm:text-sm font-semibold tracking-tight text-[#171717] whitespace-nowrap">
            GEA-SK CRM
          </span>
          <span className="mt-0.5 hidden sm:block text-[11px] font-medium text-[#777777] whitespace-nowrap">
            {subtitle}
          </span>
        </div>
      )}
    </Link>
  );
}
