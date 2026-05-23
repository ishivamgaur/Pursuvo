"use client";

import { useState, useCallback } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/cn";

export function DropZone({
  onFile,
  accept,
  label,
  hint,
  icon,
  preview,
  onClear,
}: {
  onFile: (file: File) => void;
  accept: string;
  label: string;
  hint: string;
  icon?: React.ReactNode;
  preview?: React.ReactNode;
  onClear?: () => void;
}) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  if (preview) {
    return (
      <div className="rounded-xl border border-(--border) bg-(--muted-bg)/50 p-3">
        <div className="flex items-center justify-between gap-3">{preview}</div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="mt-2 text-[10px] font-bold text-rose-500 hover:underline cursor-pointer"
          >
            Remove
          </button>
        )}
      </div>
    );
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 transition-all",
        dragging
          ? "border-(--brand) bg-(--brand-muted) scale-[1.01]"
          : "border-(--border) bg-(--input-bg)/30 hover:border-(--brand)/50 hover:bg-(--brand-muted)/30",
      )}
    >
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
          dragging ? "bg-(--brand) text-white" : "bg-(--muted-bg) text-(--muted)",
        )}
      >
        {icon || <Upload className="h-5 w-5" />}
      </div>
      <span className="text-xs font-bold text-(--foreground)">{label}</span>
      <span className="text-center text-[10px] font-medium text-(--muted)">{hint}</span>
    </label>
  );
}
