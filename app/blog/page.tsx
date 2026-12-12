import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { PageHeader } from "@/components/page-header";
import { EntryList, Entry, Meta } from "@/components/entry-list";
import { getPosts, getUpcomingPosts } from "@/lib/mdx";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function BlogPage() {
  const posts = await getPosts('blog');
  const upcoming = await getUpcomingPosts('blog');

  return (
    <Container>
      <Section>
        <div className="space-y-10">
          <PageHeader
            title="Blog"
            description="I mostly write about the things I'm building, the bugs that wasted my time, and the engineering rabbit holes worth going down."
          />

          {posts.length === 0 && upcoming.length === 0 ? (
            <div className="py-16">
              <p className="text-lg text-foreground-secondary mb-6">No posts yet.</p>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-accent hover:text-accent-secondary transition-colors group"
              >
                Explore projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ) : (
            <EntryList>
              {upcoming.map((post) => (
                <Entry
                  key={post.slug}
                  id={post.slug}
                  title={post.title}
                  description={post.description}
                  meta={<Meta parts={["coming soon", post.project]} />}
                />
              ))}
              {posts.map((post) => (
                <Entry
                  key={post.slug}
                  title={post.title}
                  href={`/blog/${post.slug}`}
                  description={post.description}
                  meta={<Meta parts={[post.formattedDate, post.readingTime]} />}
                />
              ))}
            </EntryList>
          )}
        </div>
      </Section>
    </Container>
  );
}
