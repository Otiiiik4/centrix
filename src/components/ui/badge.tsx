import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "ready" | "waiting" | "blocked"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-primary text-primary-foreground hover:bg-primary/80",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
    outline: "text-foreground border border-input",
    ready: "bg-green-500/20 text-green-400 border border-green-500/50 neon-glow-green",
    waiting: "bg-orange-500/20 text-orange-400 border border-orange-500/50 neon-glow-orange",
    blocked: "bg-red-500/20 text-red-400 border border-red-500/50 neon-glow-red",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[4px] border px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
