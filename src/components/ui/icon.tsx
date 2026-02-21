import * as React from "react"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface IconProps extends React.ComponentProps<LucideIcon> {
  icon: LucideIcon
}

function Icon({ icon: Icon, className, ...props }: IconProps) {
  return <Icon className={cn("text-primary", className)} {...props} />
}

export { Icon } 