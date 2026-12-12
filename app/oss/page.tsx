import type { Metadata } from "next";
import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { PageHeader } from "@/components/page-header";
import { OssDashboard } from "@/components/oss-dashboard";
import { getContributions, getOssStats, ossSyncedAt } from "@/lib/oss";

export const metadata: Metadata = {
  title: "Open source | Saksham",
  description: "Pull requests and issues on open source projects, synced from GitHub.",
};

export default function OssPage() {
  const stats = getOssStats();
  const items = getContributions();

  const cells = [
    { value: stats.merged, label: "merged prs" },
    { value: stats.openPrs, label: "open prs" },
    { value: stats.issues, label: "issues" },
    { value: stats.repos, label: "repos" },
  ];

  return (
    <Container>
      <Section>
        <div className="space-y-10">
          <div>
            <PageHeader
              title="Open source"
              description="Pull requests and issues I've opened on projects I don't own. Mostly Go infrastructure: storage, consensus, messaging and container runtimes."
            />
            <p className="mt-3 font-mono text-xs text-zinc-500">
              synced from github · {ossSyncedAt}
            </p>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {cells.map((cell) => (
              <div
                key={cell.label}
                className="flex flex-col-reverse rounded-xl border border-zinc-900 bg-background/40 px-4 py-3"
              >
                <dt className="mt-1 font-mono text-[11px] text-zinc-500">{cell.label}</dt>
                <dd className="text-2xl font-medium tracking-tight text-foreground tabular-nums">
                  {cell.value}
                </dd>
              </div>
            ))}
          </dl>

          <OssDashboard items={items} />
        </div>
      </Section>
    </Container>
  );
}
