"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { PageContainer } from "@/components/layout/page-container";

export function AppFooter({ showWatermark = false }: { showWatermark?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <footer className="relative mt-auto border-t border-(--border)/40 bg-(--card-bg)/40">
      <PageContainer className="flex flex-col items-center justify-between gap-4 py-8 text-[10px] font-bold tracking-tight text-(--muted) md:flex-row">
        <span>Pursuvo &copy; 2026 — AI job application workflow assistant</span>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <span className="cursor-default">Email-first · Resume matching · Gmail send</span>
          <div className="flex items-center gap-2 border-l border-(--border) pl-4">
            <span className="text-[9px]">Theme</span>
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-md border border-(--border) bg-(--muted-bg) px-2.5 py-1 text-[9px] font-black uppercase text-(--foreground) transition-colors hover:border-(--brand)/40 cursor-pointer"
            >
              {!mounted ? "…" : theme}
            </button>
          </div>
        </div>
      </PageContainer>

      {showWatermark && (
        <div className="pointer-events-none overflow-hidden pb-2 text-center select-none">
          <span className="inline-block bg-gradient-to-b from-(--foreground)/10 to-transparent bg-clip-text text-[12vw] font-extrabold uppercase leading-none tracking-tighter text-transparent">
            PURSUVO
          </span>
        </div>
      )}
    </footer>
  );
}
