import React from "react";
import { cn } from "@/lib/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = "", ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "theme-input w-full px-3.5 py-2 text-xs font-semibold placeholder:text-(--muted)/50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = "", ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "theme-input w-full resize-none p-3.5 text-xs font-medium leading-relaxed placeholder:text-(--muted)/40",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Label = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <label
    className={cn(
      "block text-[9px] font-black uppercase tracking-wider text-(--muted)",
      className,
    )}
  >
    {children}
  </label>
);
