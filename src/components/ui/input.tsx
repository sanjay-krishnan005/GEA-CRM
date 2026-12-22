import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#0F172A] placeholder:text-[#64748B] focus-visible:border-[#0F172A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0F172A]/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#E2E8F0]/60 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
