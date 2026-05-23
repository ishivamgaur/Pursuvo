import Link from "next/link";
import { Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

export function CtaSection() {
  return (
    <section className="py-20 md:py-28">
      <PageContainer>
        <div className="glass-panel mx-auto max-w-3xl px-8 py-14 text-center md:px-12">
          <SectionHeader
            badge="Start now"
            badgeIcon={<Rocket className="h-3 w-3" />}
            title="Stop copy-pasting."
            highlight="Apply in seconds."
            description="Upload your resume variants, paste any job post, and ship high-quality applications without the manual grind."
          />
          <div className="mt-8">
            <Link href="/dashboard">
              <Button variant="brand" size="lg" className="px-8 font-black">
                Get started — free workspace
              </Button>
            </Link>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
