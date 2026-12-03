import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/utils";

const H2Variants = cva("", {
  variants: {
    variant: {
      default: "text-[1.8rem] leading-7 font-bold tracking-tighter",
      muted: "text-base text-muted-foreground",
      lead: "text-[2rem] leading-[1] font-semibold tracking-[-.05em]",
      small: "text-xs text-muted-foreground",
      medium: "text-lg leading-7 font-semibold tracking-tighter",
      large: "text-xl font-medium",
      larger: "text-4xl font-bold leading-8 tracking-tighter",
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

function H2({ className, variant, align, ...props }: React.ComponentProps<"h2"> & VariantProps<typeof H2Variants>) {
  return <h2 data-slot="h2" className={cn(H2Variants({ variant, align, className }))} {...props} />;
}

export { H2, H2Variants };
