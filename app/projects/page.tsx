import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { PageHeader } from "@/components/page-header";
import { Meta } from "@/components/entry-list";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { projects, projectId } from "@/lib/projects";

export default function ProjectsPage() {
  return (
    <Container>
      <Section>
        <div className="space-y-10">
          <PageHeader
            title="Projects"
            description="Engineering case studies and open source projects focused on distributed systems, databases, and developer tooling."
          />

          <ul className="border-t border-zinc-900">
            {projects.map((project) => (
              <li
                key={project.title}
                id={projectId(project)}
                className="border-b border-zinc-900 py-8 scroll-mt-24"
              >
                <h2 className="text-xl font-medium text-foreground">{project.title}</h2>
                <div className="mt-1.5 font-mono text-xs text-zinc-500">
                  <Meta parts={[project.status, project.category]} />
                </div>

                <p className="mt-4 text-base text-foreground-secondary leading-relaxed max-w-2xl">
                  {project.description}
                </p>

                {project.highlights && (
                  <div className="grid gap-3 sm:grid-cols-2 mt-6">
                    {project.highlights.map((highlight) => (
                      <div
                        key={highlight.label}
                        className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-3 sm:p-4"
                      >
                        <div className="text-sm font-medium text-accent mb-1.5">
                          {highlight.label}
                        </div>
                        <p className="text-sm text-foreground-secondary leading-relaxed">
                          {highlight.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-zinc-500" aria-label="Stack">
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
                  {project.writeup && (
                    <Link
                      href={project.writeup.href}
                      className="inline-flex items-center gap-2 py-2 whitespace-nowrap text-sm text-accent hover:text-accent-secondary transition-colors group"
                    >
                      {project.writeup.label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 py-2 whitespace-nowrap text-sm text-foreground-secondary hover:text-foreground transition-colors"
                  >
                    <FaGithub className="h-4 w-4" />
                    Source
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </Container>
  );
}
