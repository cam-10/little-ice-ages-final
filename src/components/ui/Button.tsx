import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "deep" | "secondary" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
const variants: Record<Variant, string> = {
  primary: "bg-lava text-white hover:bg-[#b05a34]",
  deep: "bg-action text-white hover:bg-action-hover",
  secondary: "border border-paper-3 bg-surface text-text hover:bg-paper-2",
  ghost: "text-text hover:bg-paper-2",
};
const sizes = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-sm", lg: "h-11 px-6 text-[15px]" };

export function buttonClass(variant: Variant = "secondary", size: keyof typeof sizes = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes; children: ReactNode }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

/** Square icon-only button. Always give it a label. */
export function IconButton({ label, className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`touch-target inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-paper-2 hover:text-text disabled:opacity-35 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
