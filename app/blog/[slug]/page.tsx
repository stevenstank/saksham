import { Container } from "@/components/container";
import { Section } from "@/components/section";
import { Badge } from "@/components/badge";
import { RelatedProject } from "@/components/related-project";
import { getPostBySlug, getPosts, getAdjacentPosts } from "@/lib/mdx";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

interface BlogPostPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug('blog', slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: `${post.title} | Saksham`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

export async function generateStaticParams() {
  const posts = await getPosts('blog');
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug('blog', slug);

  if (!post) {
    notFound();
  }

  const { previous, next } = await getAdjacentPosts('blog', post.slug);

  return (
    <Container>
      <Section>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 py-2 text-sm text-foreground-secondary hover:text-foreground transition-colors mb-6 sm:mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all posts
        </Link>

        <article className="space-y-8 max-w-[750px] mx-auto">
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl font-medium text-foreground tracking-tight text-balance break-words">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-foreground-secondary">
              <time>{post.formattedDate}</time>
              {post.formattedUpdated && (
                <>
                  <span aria-hidden="true">·</span>
                  <time>Updated {post.formattedUpdated}</time>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </div>

          <div className="prose">
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>

          {post.project && post.github && post.projectHref && (
            <RelatedProject
              name={post.project}
              description={post.description}
              github={post.github}
              href={post.projectHref}
            />
          )}

          {(previous || next) && (
            <nav aria-label="More posts" className="flex flex-col gap-6 sm:flex-row sm:justify-between sm:items-center pt-8 border-t border-zinc-900 mt-12">
              {previous ? (
                <Link
                  href={`/blog/${previous.slug}`}
                  className="flex items-center gap-2 py-1 text-sm text-foreground-secondary hover:text-foreground transition-colors group sm:max-w-[45%]"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 group-hover:-translate-x-1 transition-transform" />
                  <div className="text-left">
                    <div className="text-xs text-foreground-secondary/60 mb-1">Previous</div>
                    <div className="font-medium">{previous.title}</div>
                  </div>
                </Link>
              ) : (
                <div />
              )}
              
              {next ? (
                <Link
                  href={`/blog/${next.slug}`}
                  className="flex items-center justify-end gap-2 py-1 text-sm text-foreground-secondary hover:text-foreground transition-colors group sm:max-w-[45%] sm:ml-auto"
                >
                  <div className="text-right">
                    <div className="text-xs text-foreground-secondary/60 mb-1">Next</div>
                    <div className="font-medium">{next.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              ) : (
                <div />
              )}
            </nav>
          )}
        </article>
      </Section>
    </Container>
  );
}
