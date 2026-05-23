"use client";

import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  hint,
  accent,
  onClick,
  active,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "brand" | "amber" | "emerald" | "rose" | "purple" | "default";
  onClick?: () => void;
  active?: boolean;
}) {
  const accents = {
    brand: "text-(--brand)",
    amber: "text-amber-500",
    emerald: "text-emerald-500",
    rose: "text-rose-500",
    purple: "text-purple-500",
    default: "text-(--foreground)",
  };

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "stat-card group text-left transition-all",
        onClick && "cursor-pointer hover:border-(--brand)/40 hover:shadow-md",
        active && "border-(--brand)/50 ring-2 ring-(--brand-muted)",
      )}
    >
      <span className="text-[9px] font-black uppercase tracking-widest text-(--muted)">
        {label}
      </span>
      <div className="mt-2 flex items-baseline gap-2">
        <span
          className={cn(
            "text-2xl font-black tabular-nums transition-transform group-hover:scale-105",
            accents[accent || "default"],
          )}
        >
          {value}
        </span>
        {hint && <span className="text-[10px] font-semibold text-(--muted)">{hint}</span>}
      </div>
    </Tag>
  );
}
