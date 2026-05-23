"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Fingerprint, ArrowUpRight, Sun, Moon, Layers, Briefcase, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";
import { cn } from "@/lib/cn";

type WorkspaceTab = "assistant" | "tracker" | "resumes";

export function AppHeader({
  variant = "marketing",
  activeTab,
  onTabChange,
}: {
  variant?: "marketing" | "workspace";
  activeTab?: WorkspaceTab;
  onTabChange?: (tab: WorkspaceTab) => void;
}) {
  const { data: session, status: authStatus } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <header className="sticky top-0 z-40 border-b border-(--border)/50 bg-(--header-bg) backdrop-blur-xl">
      <PageContainer className="flex h-16 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand) text-white shadow-[0_0_24px_var(--brand-glow)]">
              <Fingerprint className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-bold tracking-tight">Pursuvo</span>
              {variant === "workspace" && (
                <span className="block text-[9px] font-bold text-(--muted)">Workspace</span>
              )}
            </div>
          </Link>
        </div>

        {variant === "workspace" && onTabChange && (
          <nav className="hidden rounded-xl border border-(--border)/60 bg-(--muted-bg)/80 p-1 md:flex">
            {(
              [
                { id: "assistant" as const, label: "Assistant", icon: Layers },
                { id: "tracker" as const, label: "Tracker", icon: Briefcase },
                { id: "resumes" as const, label: "Resumes", icon: FileText },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                  activeTab === id
                    ? "bg-(--foreground) text-(--background) shadow-sm"
                    : "text-(--muted) hover:text-(--foreground)",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>
        )}

        {variant === "marketing" && (
          <Link
            href="/dashboard"
            className="hidden text-[11px] font-bold text-(--muted) transition-colors hover:text-(--foreground) sm:block"
          >
            Launch Dashboard
          </Link>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Toggle theme"
          >
            {!mounted || theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {variant === "marketing" &&
            (session ? (
              <Link href="/dashboard">
                <Button variant="brand" size="sm" className="gap-1">
                  Workspace <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            ) : (
              <Button onClick={() => signIn("google")} variant="brand" size="sm">
                Sign In
              </Button>
            ))}

          {variant === "workspace" && (
            <>
              {authStatus === "loading" ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-(--border) border-t-(--brand)" />
              ) : session ? (
                <div className="flex items-center gap-2">
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="h-7 w-7 rounded-full border border-(--border)"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-(--brand) text-[10px] font-bold text-white">
                      {session.user?.name?.charAt(0) || "U"}
                    </div>
                  )}
                  <span className="hidden text-xs font-bold sm:block">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                  <Button
                    onClick={() => signOut()}
                    variant="ghost"
                    size="sm"
                    className="hidden text-[10px] sm:inline-flex"
                  >
                    Sign out
                  </Button>
                </div>
              ) : (
                <Button onClick={() => signIn("google")} variant="brand" size="sm">
                  Connect Gmail
                </Button>
              )}
            </>
          )}
        </div>
      </PageContainer>
    </header>
  );
}
