import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-transform duration-300 disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300",
  {
    variants: {
      variant: {
        default:
          "bg-[--slate-900] text-[--white] px-6 py-3 shadow-[var(--shadow-soft)] hover:scale-[1.01] active:scale-[0.99]",
        secondary:
          "bg-[--white] text-[--slate-900] border border-[rgba(15,23,42,0.08)] px-5 py-3 hover:border-[rgba(15,23,42,0.18)] hover:scale-[1.01]",
        ghost:
          "bg-transparent text-[--slate-900] px-4 py-2 hover:bg-[rgba(148,163,184,0.12)] hover:scale-[1.01]",
        subtle:
          "bg-[rgba(255,255,255,0.6)] text-[--slate-900] border border-white/40 backdrop-blur-xl px-5 py-3 hover:bg-white/80 hover:scale-[1.01]",
        link: "text-[--slate-700] underline-offset-4 hover:underline",
        destructive:
          "bg-[#e5484d] text-white px-6 py-3 hover:bg-[#b9383d] hover:scale-[1.01]",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9",
        "icon-lg": "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
