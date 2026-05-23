import { cn } from "@/lib/cn";
import { CheckCircle2 } from "lucide-react";

export const MVP_WORKFLOW_STEPS = [
  { id: 1, label: "Upload Resumes", short: "Resumes" },
  { id: 2, label: "Job Input", short: "Input" },
  { id: 3, label: "AI Extract", short: "Extract" },
  { id: 4, label: "Match Resume", short: "Match" },
  { id: 5, label: "Draft Email", short: "Draft" },
  { id: 6, label: "Review & Send", short: "Send" },
  { id: 7, label: "Track Status", short: "Track" },
] as const;

export function WorkflowSteps({
  activeStep = 1,
  compact = false,
  className,
}: {
  activeStep?: number;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-stretch justify-between gap-1 sm:gap-2">
        {MVP_WORKFLOW_STEPS.map((step, index) => {
          const done = step.id < activeStep;
          const current = step.id === activeStep;
          const isLast = index === MVP_WORKFLOW_STEPS.length - 1;

          return (
            <div key={step.id} className="flex min-w-0 flex-1 items-center">
              <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[10px] font-black transition-all duration-300 sm:h-9 sm:w-9",
                    done && "border-(--brand) bg-(--brand-muted) text-(--brand)",
                    current &&
                      "border-(--brand) bg-(--brand) text-white shadow-[0_0_20px_var(--brand-glow)]",
                    !done && !current && "border-(--border) text-(--muted)",
                  )}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : step.id}
                </div>
                <span
                  className={cn(
                    "hidden text-center text-[9px] font-bold uppercase tracking-wider sm:block",
                    current ? "text-(--foreground)" : "text-(--muted)",
                  )}
                >
                  {compact ? step.short : step.label}
                </span>
                <span
                  className={cn(
                    "text-center text-[8px] font-bold uppercase tracking-wider sm:hidden",
                    current ? "text-(--foreground)" : "text-(--muted)",
                  )}
                >
                  {step.short}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "mx-0.5 mb-6 h-px flex-1 sm:mx-1 sm:mb-7",
                    done ? "bg-(--brand)/50" : "bg-(--border)",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WorkflowStepLabel({
  step,
  title,
  className,
}: {
  step: number;
  title: string;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "flex items-center gap-2 text-xs font-bold text-(--foreground)",
        className,
      )}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-md border border-(--border) bg-(--brand-muted) text-[10px] font-black text-(--brand)">
        {step}
      </span>
      {title}
    </h2>
  );
}
