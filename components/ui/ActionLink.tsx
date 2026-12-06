import { ReactNode, CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ActionLinkProps = {
  children: ReactNode;
  onClick?: () => void;
  action?: "button" | "submit";
  variant?: "primary" | "secondary" | "outline" | "white-outline" | "ghost" | "white" | "link";
  size?: "sm" | "md" | "lg";
  width?: "auto" | "full" | "fit" | CSSProperties["width"];
  curve?: "full" | "none" | "sm" | "md" | "lg" | "xl" | CSSProperties["borderRadius"];
  className?: string;
  icon?: boolean;
  loading?: boolean;
  disabled?: boolean;
};

const variants = {
  primary: "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)]",
  secondary: "bg-[var(--accent-light-secondary)] text-[var(--text-primary)] hover:bg-[var(--accent-light-hover)]",
  outline:
    "border border-[var(--border-slightly-darker)] bg-transparent text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-light)]",
  ghost: "bg-transparent text-[var(--accent-primary)] hover:bg-[var(--accent-light)]",
  white: "bg-white text-[var(--accent-primary)] hover:bg-[#f4f5f0]",
  "white-outline": "border border-white/70 bg-transparent text-white hover:border-white hover:bg-white/10",
  link: "rounded-none border-b border-[var(--border-slightly-darker)] bg-transparent px-0 py-0 text-[var(--accent-primary)] hover:border-[var(--accent-hover)] hover:bg-transparent hover:text-[var(--accent-hover)]",
};

const sizes = {
  sm: "gap-2 py-1.5 pr-1.5 pl-4 text-[11px]",
  md: "gap-3 py-2 pr-2 pl-5 text-xs",
  lg: "gap-3.5 py-2.5 pr-2.5 pl-6 text-sm",
};

const iconSizes = {
  sm: "h-6 w-6",
  md: "h-7 w-7",
  lg: "h-8 w-8",
};

const widths = {
  auto: "w-auto",
  full: "w-full",
  fit: "w-fit",
};

const curves = {
  full: "rounded-full",
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};

export default function ActionLink({
  children,
  onClick,
  action = "button",
  variant = "primary",
  size = "md",
  width = "auto",
  curve = "full",
  className = "",
  icon = true,
  loading = false,
  disabled = false,
}: ActionLinkProps) {
  const isTextLink = variant === "link";
  const isDisabled = disabled || loading;

  const widthClass = typeof width === "string" && width in widths ? widths[width as keyof typeof widths] : "";

  const curveClass = typeof curve === "string" && curve in curves ? curves[curve as keyof typeof curves] : "";

  return (
    <button
      type={action}
      onClick={onClick}
      disabled={isDisabled}
      style={{
        width: widthClass ? undefined : width,
        borderRadius: isTextLink ? undefined : curveClass ? undefined : curve,
      }}
      className={cn(
        "group inline-flex cursor-pointer items-center justify-center",
        "font-light tracking-normal capitalize",
        "transition-all duration-300",
        "focus-visible:ring-2 focus-visible:outline-none",
        "focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",

        action === "submit" && "h-[var(--input-height)]",

        !isTextLink && curveClass,
        !isTextLink && "hover:-translate-y-0.5",

        widthClass,
        variants[variant],
        !isTextLink && sizes[size],

        isTextLink && "gap-2 pb-2 text-xs",

        className,
      )}
    >
      {children}

      {icon && !loading && (
        <span
          className={cn(
            "grid shrink-0 place-items-center transition-transform duration-300",
            isTextLink
              ? "bg-transparent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              : cn("rounded-full bg-black/5 group-hover:rotate-45", iconSizes[size]),
          )}
        >
          <ArrowUpRight size={isTextLink ? 14 : size === "sm" ? 13 : size === "lg" ? 17 : 15} strokeWidth={1.5} />
        </span>
      )}
    </button>
  );
}
