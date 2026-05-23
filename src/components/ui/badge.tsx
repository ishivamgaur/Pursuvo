import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "brand"
    | "success"
    | "pending"
    | "interview"
    | "rejected"
    | "violet"
    | "emerald"
    | "indigo"
    | "cyan";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = "", variant = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center rounded-lg border px-2.5 py-1 text-[9px] font-black uppercase tracking-wide transition-colors select-none";

    const variants = {
      default: "border-transparent bg-(--foreground) text-(--background)",
      secondary: "border-(--border) bg-(--muted-bg) text-(--foreground)",
      outline: "border-(--border) text-(--muted) bg-transparent",
      brand:
        "border-(--brand)/30 bg-(--brand-muted) text-(--brand) normal-case tracking-normal font-bold",
      success: "bg-emerald-500/10 text-emerald-650 dark:text-emerald-450 border-emerald-500/10",
      pending: "bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/10",
      interview: "bg-purple-500/10 text-purple-650 dark:text-purple-300 border-purple-500/10",
      rejected: "bg-rose-500/10 text-rose-650 dark:text-rose-400 border-rose-500/10",
      violet:
        "bg-zinc-900/10 text-zinc-900 dark:bg-zinc-100/10 dark:text-zinc-100 border-zinc-500/10",
      emerald:
        "bg-zinc-900/10 text-zinc-900 dark:bg-zinc-100/10 dark:text-zinc-100 border-zinc-500/10",
      indigo:
        "bg-zinc-900/10 text-zinc-900 dark:bg-zinc-100/10 dark:text-zinc-100 border-zinc-500/10", // Obsidian brand tag
      cyan: "bg-zinc-900/10 text-zinc-900 dark:bg-zinc-100/10 dark:text-zinc-100 border-zinc-500/10",
    };

    return (
      <span ref={ref} className={`${baseStyles} ${variants[variant]} ${className}`} {...props} />
    );
  },
);

Badge.displayName = "Badge";
