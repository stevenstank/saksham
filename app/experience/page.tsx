import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { PageHeader } from "@/components/page-header";

const experience = [
  {
    title: "Software Engineering Intern",
    organization: "Stealth Startup",
    period: "Apr 2026 – Jul 2026",
    description: "Worked across backend and full-stack features: shipped production code, built internal tools and improved existing systems.",
    tech: ["Next.js", "TypeScript", "Strapi", "PostgreSQL", "AI"],
  },
];

export default function ExperiencePage() {
  return (
    <Container>
      <Section>
        <div className="space-y-10">
          <PageHeader title="Experience" />

          <ul className="border-t border-zinc-900">
            {experience.map((item) => (
              <li key={`${item.organization}-${item.period}`} className="border-b border-zinc-900 py-6 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="text-xl font-medium text-foreground">
                    {item.title}
                    <span className="text-foreground-secondary font-normal"> · {item.organization}</span>
                  </h2>
                  <p className="font-mono text-xs text-zinc-500">{item.period}</p>
                </div>
                <p className="text-base text-foreground-secondary leading-relaxed max-w-2xl">
                  {item.description}
                </p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-zinc-500" aria-label="Stack">
                  {item.tech.map((tech) => (
                    <li key={tech}>
                      {tech}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </Container>
  );
}
