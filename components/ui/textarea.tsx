import * as React from "react";
import { cn } from "../../utils/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-[100px] w-full rounded-sm border border-solid border-[var(--border-light)]",
        "bg-white px-3 py-2 text-xs font-medium tracking-normal",
        "text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
        "resize-y shadow-none transition-colors outline-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-[var(--border-strong)] focus-visible:ring-0",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
