import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/utils";

const SpanVariants = cva("", {
  variants: {
    variant: {
      default:
        "text-[1.5rem] leading-7 font-semibold tracking-tighter [font-family:var(--font-playwrite_hrvatska)] text-[var(--accent-primary)]",
      accent:
        "text-[1.8rem] leading-7 font-light tracking-tighter [font-family:var(--font-playwrite_hrvatska)] text-[var(--accent-primary)] inline-block",
      muted: "text-base text-muted-foreground",
      lead: "text-[2rem] leading-[1] font-semibold tracking-[-.05em]",
      small: "text-xs text-muted-foreground",
      medium: "text-lg leading-7 font-semibold tracking-tighter",
      large: "text-xl font-medium",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
      justify: "text-justify",
    },
  },
  defaultVariants: {
    variant: "default",
    align: "left",
  },
});

function Span({ className, variant, align, ...props }: React.ComponentProps<"span"> & VariantProps<typeof SpanVariants>) {
  return <span data-slot="span" className={cn(SpanVariants({ variant, align, className }))} {...props} />;
}

export { Span, SpanVariants };
