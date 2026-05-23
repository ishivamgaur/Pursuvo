import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "glass"
    | "indigo"
    | "brand";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none border border-transparent cursor-pointer";

    const variants = {
      default: "bg-(--foreground) text-(--background) hover:opacity-90 shadow-sm",
      brand:
        "bg-(--brand) text-white hover:bg-(--brand-hover) shadow-[0_4px_20px_var(--brand-glow)] border-transparent",
      indigo:
        "bg-(--brand) text-white hover:bg-(--brand-hover) shadow-[0_4px_20px_var(--brand-glow)] border-transparent",
      destructive: "bg-rose-600 text-white hover:bg-rose-500 shadow-sm",
      outline:
        "border-(--border) bg-transparent hover:bg-(--muted-bg) text-(--foreground)",
      secondary:
        "bg-(--muted-bg) text-(--foreground) hover:opacity-90 border-(--border)",
      ghost: "text-(--muted) hover:text-(--foreground) hover:bg-(--muted-bg)",
      glass:
        "bg-(--card-bg) border-(--border) hover:bg-(--muted-bg) text-(--foreground)",
    };

    const sizes = {
      default: "h-10 px-4 py-2.5",
      sm: "h-8 px-3 rounded-lg text-[10px]",
      lg: "h-11 px-6 py-3 rounded-xl text-xs",
      icon: "h-9 w-9 p-0 rounded-lg",
    };

    const combinedClass = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

    return <button ref={ref} className={combinedClass} {...props} />;
  },
);

Button.displayName = "Button";
