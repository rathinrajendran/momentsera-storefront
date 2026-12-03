import * as React from "react";
import { cn } from "../../utils/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-[var(--input-height)] w-full rounded-[var(--input-radius)] border border-solid border-[var(--input-border)]",
        "bg-[var(--input-bg)] px-3.5 text-xs font-medium tracking-normal",
        "text-[var(--text-primary)] placeholder:text-[var(--input-placeholder)]",
        "transition-[border-color,background-color] duration-200 outline-none",
        "hover:not-disabled:not-focus-visible:border-[var(--input-border-hover)]",
        "focus-visible:border-[var(--input-border-focus)]",
        "aria-invalid:border-[var(--input-error-border)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--input-bg-disabled)] disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
