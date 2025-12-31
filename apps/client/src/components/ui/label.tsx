import * as React from "react";
import { cn } from "../../lib/utils";

export const Label = ({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className={cn("text-xs font-semibold uppercase tracking-wide text-ink-500", className)} {...props} />
);
