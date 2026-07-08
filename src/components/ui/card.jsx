import { cn } from "@/lib/utils"

const Card = ({ className, ...props }) => (
  <div className={cn("rounded-xl border bg-[#0f1a0f]/80 text-white shadow", className)} {...props} />
)
const CardHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
)
const CardTitle = ({ className, ...props }) => (
  <h3 className={cn("font-semibold leading-none tracking-tight", className)} {...props} />
)
const CardDescription = ({ className, ...props }) => (
  <p className={cn("text-sm text-white/40", className)} {...props} />
)
const CardContent = ({ className, ...props }) => (
  <div className={cn("p-6 pt-0", className)} {...props} />
)

export { Card, CardHeader, CardTitle, CardDescription, CardContent }