import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] transition-colors outline-none placeholder:text-[#64748B] focus-visible:border-[#0F172A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0F172A]/15 disabled:cursor-not-allowed disabled:bg-[#E2E8F0]/60 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
