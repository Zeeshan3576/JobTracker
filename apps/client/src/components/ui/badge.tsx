import * as React from "react";
import { cn } from "../../lib/utils";

export const Badge = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full bg-ink-500/10 px-2.5 py-1 text-xs font-semibold text-ink-700",
      className
    )}
    {...props}
  />
);
