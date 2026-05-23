import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";

export function SectionHeader({
  badge,
  badgeIcon,
  title,
  highlight,
  description,
  align = "center",
  className,
}: {
  badge: string;
  badgeIcon?: React.ReactNode;
  title: string;
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-5",
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl text-left",
        className,
      )}
    >
      <div className={cn("inline-flex", align === "center" && "justify-center w-full")}>
        <Badge variant="brand" className="gap-1.5 px-3.5 py-1.5 normal-case tracking-normal">
          {badgeIcon}
          {badge}
        </Badge>
      </div>
      <h2 className="text-3xl font-extrabold tracking-tight leading-tight sm:text-4xl">
        {title} {highlight && <span className="gradient-text-brand">{highlight}</span>}
      </h2>
      {description && (
        <p className="text-sm font-medium leading-relaxed text-(--muted)">{description}</p>
      )}
    </div>
  );
}
