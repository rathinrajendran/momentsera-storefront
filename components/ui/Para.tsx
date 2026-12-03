import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/utils";

const paragraphVariants = cva("", {
  variants: {
    variant: {
      default: "text-[0.8rem] font-light leading-6 tracking-normal text-[var(--text-primary)]",
      muted: "text-[0.8rem] font-light leading-6 tracking-normal text-[var(--text-muted)]",
      lead: "text-[1rem] font-regular leading-6 tracking-normal text-[var(--text-primary)]",
      small: "text-[0.7rem] sm:text-[0.8rem] leading-[2] font-light tracking-[0rem] text-muted-foreground",
      verySmall: "text-[0.6rem] sm:text-[0.7rem] leading-[2] font-light tracking-[0.01rem] text-muted-foreground",
      large: "text-[0.9rem] font-light leading-6 tracking-normal text-[var(--text-primary)]",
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

function Para({
  className,
  variant,
  align,
  ...props
}: React.ComponentProps<"p"> & VariantProps<typeof paragraphVariants>) {
  return (
    <p
      data-slot="paragraph"
      className={cn(paragraphVariants({ variant, align, className }))}
      {...props}
    />
  );
}

export { Para, paragraphVariants };
