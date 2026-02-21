"use client"

import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"

import { cn } from "@/lib/utils"

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  children?: React.ReactNode
}) {
  return (
    <div className="flex items-center space-x-2">
      <RadioGroupPrimitive.Item
        data-slot="radio-group-item"
        className={cn(
          "aspect-square size-4 shrink-0 rounded-full border-2 transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50",
          // Default state: gray border, white background
          "border-gray-300 bg-white hover:border-gray-400",
          // Checked state: green border
          "data-[state=checked]:border-primary data-[state=checked]:bg-white",
          // Focus state
          "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          className
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator
          data-slot="radio-group-indicator"
          className="relative flex items-center justify-center"
        >
          <div className="w-2 h-2 bg-primary rounded-full" />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
      {children && (
        <span className="text-sm text-gray-700 select-none">
          {children}
        </span>
      )}
    </div>
  )
}

export { RadioGroup, RadioGroupItem }