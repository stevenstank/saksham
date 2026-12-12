import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { FadeIn } from "@/components/fade-in";
import { EntryList, Entry, Meta } from "@/components/entry-list";
import { getPosts } from "@/lib/mdx";
import { projects, projectId } from "@/lib/projects";
import { getContributions, getOssStats } from "@/lib/oss";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const inlineLink =
  "text-foreground underline decoration-zinc-600 underline-offset-4 hover:text-accent hover:decoration-accent transition-colors";

function SectionHeading({ id, href, children }: { id: string; href: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between mb-2">
      <h2 id={id} className="text-sm font-medium text-foreground-secondary">
        {children}
      </h2>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 py-1 text-sm text-accent hover:text-accent-secondary transition-colors group"
      >
        See all
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

export default async function Home() {
  const posts = (await getPosts("blog")).slice(0, 3);
  const oss = getOssStats();
  const latestMerged = getContributions().filter((c) => c.status === "merged").slice(0, 3);

  return (
    <Container>
      <Section className="pt-14 sm:pt-24 pb-16">
        <FadeIn>
          <div className="space-y-20">
            <header className="space-y-6">
              <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-foreground">
                hi, i&apos;m saksham<span className="text-accent">.</span>
              </h1>
              <p className="max-w-2xl text-lg text-foreground-secondary leading-relaxed">
                A computer science student who builds backend and systems software from
                the ground up, mostly in Go. Most of my{" "}
                <Link href="/projects" className={inlineLink}>projects</Link>{" "}started
                with a simple question, and the fastest way I&apos;ve found to answer it is to build
                it myself, then{" "}
                <Link href="/blog" className={inlineLink}>write about it</Link>.
              </p>
            </header>

            <section aria-labelledby="work">
              <SectionHeading id="work" href="/projects">Projects</SectionHeading>
              <EntryList>
                {projects.filter((p) => p.writeup).map((project) => (
                  <Entry
                    key={project.title}
                    title={project.title}
                    href={`/projects#${projectId(project)}`}
                    description={project.summary}
                    meta={<Meta parts={project.tech.slice(0, 3)} />}
                  />
                ))}
              </EntryList>
            </section>

            {latestMerged.length > 0 && (
              <section aria-labelledby="oss">
                <SectionHeading id="oss" href="/oss">Open source</SectionHeading>
                <p className="mb-4 font-mono text-xs text-zinc-500">
                  <Meta parts={[`${oss.merged} merged prs`, `${oss.openPrs} open`, `${oss.repos} repos`]} />
                </p>
                <EntryList>
                  {latestMerged.map((c) => (
                    <Entry
                      key={c.url}
                      title={c.title}
                      href={c.url}
                      external
                      meta={<Meta parts={[c.repo, `#${c.number}`, `merged ${c.formattedDate}`]} />}
                    />
                  ))}
                </EntryList>
              </section>
            )}

            {posts.length > 0 && (
              <section aria-labelledby="writing">
                <SectionHeading id="writing" href="/blog">Writing</SectionHeading>
                <EntryList>
                  {posts.map((post) => (
                    <Entry
                      key={post.slug}
                      title={post.title}
                      href={`/blog/${post.slug}`}
                      meta={<Meta parts={[post.formattedDate, post.readingTime]} />}
                    />
                  ))}
                </EntryList>
              </section>
            )}
          </div>
        </FadeIn>
      </Section>
    </Container>
  );
}
