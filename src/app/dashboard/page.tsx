"use client";

import { AppHeader } from "@/components/layout/app-header";
import { AppFooter } from "@/components/layout/app-footer";
import { PageContainer } from "@/components/layout/page-container";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { OverviewBar } from "@/components/dashboard/overview-bar";
import { AssistantTab } from "@/components/dashboard/assistant-tab";
import { TrackerTab } from "@/components/dashboard/tracker-tab";
import { ResumesTab } from "@/components/dashboard/resumes-tab";
import { useDashboard } from "@/hooks/use-dashboard";
import { cn } from "@/lib/cn";

export default function DashboardPage() {
  const d = useDashboard();

  return (
    <div className="flex min-h-screen flex-col">
      {d.toast && (
        <div className="fixed bottom-6 right-6 z-50 flex animate-slideUp items-center gap-3 rounded-xl border border-(--brand)/30 bg-(--card-bg) px-4 py-3 shadow-2xl">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              d.toast.type === "success"
                ? "bg-(--brand)"
                : d.toast.type === "error"
                  ? "bg-rose-500"
                  : "bg-(--muted)",
            )}
          />
          <span className="text-xs font-bold">{d.toast.message}</span>
        </div>
      )}

      <Dialog
        open={!!d.previewApp}
        onClose={() => d.setPreviewApp(null)}
        title={d.previewApp ? `${d.previewApp.company} — email draft` : ""}
      >
        {d.previewApp && (
          <div className="space-y-4 text-sm">
            <div>
              <Label>Subject</Label>
              <p className="mt-1 font-bold">{d.previewApp.generatedSubject}</p>
            </div>
            <div>
              <Label>Body</Label>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-(--border) bg-(--input-bg)/50 p-4 font-sans text-xs leading-relaxed">
                {d.previewApp.generatedBody}
              </pre>
            </div>
          </div>
        )}
      </Dialog>

      <AppHeader variant="workspace" activeTab={d.activeTab} onTabChange={d.setActiveTab} />

      <div className="flex gap-2 border-b border-(--border)/40 bg-(--card-bg)/80 px-4 py-2.5 md:hidden">
        {(
          [
            { id: "assistant" as const, label: "Assistant" },
            { id: "tracker" as const, label: "Tracker" },
            { id: "resumes" as const, label: "Resumes" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => d.setActiveTab(tab.id)}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer",
              d.activeTab === tab.id ? "bg-(--brand) text-white" : "text-(--muted)",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <main className="flex-1 py-6 md:py-8">
        <PageContainer className="space-y-6">
          <div>
            <h1 className="text-lg font-black tracking-tight md:text-xl">Workspace</h1>
            <p className="text-xs text-(--muted)">
              Apply faster with AI extraction, resume matching, and Gmail outreach.
            </p>
          </div>

          <OverviewBar
            resumeCount={d.resumes.length}
            stats={d.stats}
            gmailConnected={d.gmailConnected}
            onNavigate={d.setActiveTab}
          />

          <Tabs value={d.activeTab} onValueChange={(v) => d.setActiveTab(v as typeof d.activeTab)}>
            <TabsContent value="assistant">
              <AssistantTab d={d} />
            </TabsContent>
            <TabsContent value="tracker">
              <TrackerTab d={d} />
            </TabsContent>
            <TabsContent value="resumes">
              <ResumesTab d={d} />
            </TabsContent>
          </Tabs>
        </PageContainer>
      </main>

      <AppFooter />
    </div>
  );
}
