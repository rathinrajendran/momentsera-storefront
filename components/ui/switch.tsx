"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "../../utils/utils";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <div className="flex justify-end">
      <SwitchPrimitive.Root
        data-slot="switch"
        className={cn(
          "peer inline-flex h-[1.05rem] w-10 shrink-0 cursor-pointer items-center",
          "rounded-full border border-[var(--input-border)]",
          "bg-[var(--input-bg)]",
          "transition-[border-color,background-color] duration-200 outline-none",
          "hover:not-disabled:border-[var(--input-border-hover)]",
          "focus-visible:border-[var(--input-border-focus)]",
          "focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2",
          "data-[state=checked]:border-[var(--accent-primary)]",
          "data-[state=checked]:bg-[var(--accent-primary)]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className={cn(
            "pointer-events-none block h-[0.85rem] w-6 rounded-full ring-0",
            "transition-[transform,background-color] duration-200",
            "data-[state=checked]:translate-x-[calc(100%-(10.5px))]",
            "data-[state=checked]:bg-white",
            "data-[state=unchecked]:translate-x-[1px]",
            "data-[state=unchecked]:bg-[var(--input-border)]",
          )}
        />
      </SwitchPrimitive.Root>
    </div>
  );
}

export { Switch };
