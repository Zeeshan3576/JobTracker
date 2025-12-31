import * as React from "react";
import { cn } from "../../lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[120px] w-full rounded-xl border border-ink-500/20 bg-white/90 px-3 py-2 text-sm text-ink-900 shadow-sm outline-none transition focus:border-ink-500 focus:ring-2 focus:ring-ink-500/20",
      className
    )}
    {...props}
  />
));

Textarea.displayName = "Textarea";
