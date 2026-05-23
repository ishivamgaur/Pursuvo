import { ShieldCheck, Mail, Layers, Image, Sparkles, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

const FEATURES = [
  {
    step: "01",
    icon: Image,
    title: "Unstructured job input",
    problem:
      "Screenshots, Telegram forwards, and messy recruiter posts are hard to parse manually.",
    solution:
      "Gemini vision + Groq extract role, stack, company, and recruiter email into structured JSON.",
  },
  {
    step: "02",
    icon: Layers,
    title: "Intelligent resume selection",
    problem: "Sending a frontend resume to a backend role kills your chances.",
    solution:
      "Upload frontend, backend, mobile, and fullstack PDFs — Pursuvo picks the best match by stack.",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Human-like email drafts",
    problem: "Generic AI cover letters get ignored by recruiters.",
    solution: "Short, tone-controlled outreach aligned to your resume skills — not robotic spam.",
  },
  {
    step: "04",
    icon: Mail,
    title: "Email-first sending",
    problem: "Most tools only automate LinkedIn Easy Apply.",
    solution: "One-click Gmail dispatch with subject, body, and resume PDF attached.",
  },
  {
    step: "05",
    icon: Briefcase,
    title: "Application tracking",
    problem: "Spreadsheets and memory fail when you apply at volume.",
    solution: "Track applied, pending, replied, interview, and rejected — all in one dashboard.",
  },
  {
    step: "06",
    icon: ShieldCheck,
    title: "Human in the loop",
    problem: "Blind automation creates spam and mistakes.",
    solution: "Review every draft and recipient before send. You stay in control.",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-16 md:py-24">
      <PageContainer className="space-y-14">
        <SectionHeader
          badge="Why Pursuvo"
          title="Built for developers who apply across"
          highlight="multiple role tracks"
          description="Email-first outreach, smart resume targeting, and unstructured input support — the gaps other tools miss."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.step} className="group p-6 transition-transform hover:-translate-y-0.5">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border) bg-(--brand-muted) text-[10px] font-black text-(--brand)">
                  {f.step}
                </span>
                <f.icon className="h-4 w-4 text-(--brand)" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-wider">{f.title}</h3>
              <p className="mt-2 text-[11px] leading-relaxed text-(--muted)">{f.problem}</p>
              <p className="mt-3 text-[11px] font-semibold leading-relaxed text-(--foreground)">
                {f.solution}
              </p>
            </Card>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
