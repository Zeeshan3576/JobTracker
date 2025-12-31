import * as React from "react";
import { cn } from "../../lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-ink-500/20 bg-white/90 px-3 text-sm text-ink-900 shadow-sm outline-none transition focus:border-ink-500 focus:ring-2 focus:ring-ink-500/20",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
