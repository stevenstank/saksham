import Link from "next/link";
import { cn } from "@/lib/utils";

/** The one list style used for projects and posts across the site. */
export function EntryList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("border-t border-zinc-900", className)}>{children}</ul>;
}

interface EntryProps {
  title: string;
  /** Without an href the entry is not a link (an announced, unwritten post). */
  href?: string;
  description?: string;
  /** Small mono line under the description: date, reading time, stack. */
  meta?: React.ReactNode;
  /** Optional id, so a page can deep-link to the entry. */
  id?: string;
}

export function Entry({ title, href, description, meta, id }: EntryProps) {
  const body = (
    <>
      <h3
        className={cn(
          "text-lg font-medium text-foreground",
          href && "group-hover:text-accent transition-colors"
        )}
      >
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 text-base text-foreground-secondary leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
      {meta && <div className="mt-2.5 font-mono text-xs text-zinc-500">{meta}</div>}
    </>
  );

  return (
    <li id={id} className="border-b border-zinc-900 scroll-mt-24">
      {href ? (
        <Link href={href} className="group block py-5">
          {body}
        </Link>
      ) : (
        <div className="py-5">{body}</div>
      )}
    </li>
  );
}

/** Joins meta parts with a quiet separator. */
export function Meta({ parts }: { parts: (string | undefined | false)[] }) {
  const shown = parts.filter(Boolean) as string[];
  return (
    <>
      {shown.map((part, i) => (
        <span key={part}>
          {i > 0 && <span className="mx-2" aria-hidden="true">·</span>}
          {part}
        </span>
      ))}
    </>
  );
}
