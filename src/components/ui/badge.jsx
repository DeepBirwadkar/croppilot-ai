// src/components/ui/badge.jsx
import { cn } from "@/lib/utils"

function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-[#a3e635] text-[#0a0f0a] border-transparent hover:bg-[#84cc16]",
    secondary: "bg-white/10 text-white border-transparent hover:bg-white/20",
    destructive: "bg-red-500/20 text-red-400 border-transparent hover:bg-red-500/30",
    outline: "text-white border-white/20 bg-transparent",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    />
  )
}

export { Badge }