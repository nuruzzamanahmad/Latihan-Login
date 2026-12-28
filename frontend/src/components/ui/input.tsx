import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

type InputProps = React.ComponentProps<"input"> & {
  variant?: "default" | "underline"
}

function Input({
  className,
  type,
  variant = "default",
  ...props
}: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        variant === "underline"
          ? "auth-underline-input h-10 w-full min-w-0 rounded-none border-0 border-b border-white/50 bg-transparent px-0 py-1.5 text-base text-white transition-colors outline-none placeholder:text-transparent focus-visible:border-[#9C6FE4] focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive-text aria-invalid:ring-0"
          : "h-8 w-full min-w-0 rounded-lg border border-input bg-input-bg px-2.5 py-1 text-base text-foreground transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
