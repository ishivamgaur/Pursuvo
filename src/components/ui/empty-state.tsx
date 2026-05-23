import { cn } from "@/lib/cn";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("flex flex-col items-center justify-center gap-4 py-16 text-center", className)}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-(--border) bg-(--muted-bg) text-(--muted)">
        {icon}
      </div>
      <div className="max-w-sm space-y-1.5">
        <h3 className="text-xs font-bold text-(--foreground)">{title}</h3>
        <p className="text-[10px] font-semibold leading-relaxed text-(--muted)">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}
