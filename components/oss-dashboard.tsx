"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { ContributionRow, Kind, Status } from "@/lib/oss";
import { GithubStatusIcon, githubState } from "@/components/github-status-icon";

type KindFilter = "all" | Kind;
type StatusFilter = "all" | Status;
type Sort = "most" | "least" | "newest" | "oldest";

const STATUS_ORDER: Status[] = ["open", "merged", "resolved", "closed"];

/** Which statuses exist for each kind: issues resolve, pull requests merge. */
const STATUSES_FOR: Record<KindFilter, Status[]> = {
  all: STATUS_ORDER,
  pr: ["open", "merged", "closed"],
  issue: ["open", "resolved", "closed"],
};

interface OptionProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

function OptionGroup<T extends string>({ label, options, value, onChange }: OptionProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className="w-12 shrink-0 font-mono text-xs text-zinc-600">{label}</span>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "py-0.5 font-mono text-xs transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active ? "text-foreground" : "text-foreground-secondary hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Row({ item }: { item: ContributionRow }) {
  const { color } = githubState(item.kind, item.status, item.draft);
  const label = item.draft && item.status === "open" ? "draft" : item.status;
  return (
    <li className="border-t border-zinc-900/80">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        title={`${item.status === "open" ? "opened" : item.status} ${item.formattedDate}`}
        className="group flex items-baseline gap-3 px-4 py-2.5 transition-colors hover:bg-zinc-900/50 focus:outline-none focus-visible:bg-zinc-900/50"
      >
        <span
          className="flex shrink-0 items-center gap-1.5 self-start pt-0.5 font-mono text-[11px] sm:w-[5.25rem] sm:pt-px"
          style={{ color }}
        >
          <GithubStatusIcon kind={item.kind} status={item.status} draft={item.draft} className="h-3.5 w-3.5 shrink-0" />
          {/* Phones show the icon only; the word stays for screen readers. */}
          <span className="sr-only sm:not-sr-only">{label}</span>
        </span>
        <span className="min-w-0 flex-1 text-sm text-foreground/85 leading-snug break-words transition-colors group-hover:text-foreground">
          {item.title}
        </span>
        <span className="shrink-0 font-mono text-[11px] text-zinc-600">
          {item.kind === "issue" && <span className="hidden sm:inline">issue </span>}#{item.number}
        </span>
      </a>
    </li>
  );
}

function summarize(items: ContributionRow[]) {
  return STATUS_ORDER
    .map((status) => [status, items.filter((i) => i.status === status).length] as const)
    .filter(([, n]) => n > 0)
    .map(([status, n]) => `${n} ${status}`)
    .join(" · ");
}

function RepoGroup({ repo, rows }: { repo: string; rows: ContributionRow[] }) {
  const owner = repo.split("/")[0];
  return (
    <details open className="group/repo overflow-hidden rounded-xl border border-zinc-900 bg-background/40">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-900/50 focus:outline-none focus-visible:bg-zinc-900/50 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="font-mono text-xs text-zinc-600 transition-transform group-open/repo:rotate-90">
          ›
        </span>
        {/* A 20px avatar straight from GitHub; next/image would add nothing at this size. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://github.com/${owner}.png?size=40`}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          className="h-5 w-5 shrink-0 rounded-md border border-zinc-800"
        />
        <a
          href={`https://github.com/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 truncate font-mono text-sm text-foreground transition-colors hover:text-accent"
        >
          {repo}
        </a>
        <span className="ml-auto hidden shrink-0 font-mono text-[11px] text-zinc-500 sm:block">{summarize(rows)}</span>
        <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-500 sm:hidden">{rows.length}</span>
      </summary>
      <ul>
        {rows.map((item) => (
          <Row key={item.url} item={item} />
        ))}
      </ul>
    </details>
  );
}

export function OssDashboard({ items }: { items: ContributionRow[] }) {
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<Sort>("most");

  const groups = useMemo(() => {
    const shown = items.filter(
      (i) => (kind === "all" || i.kind === kind) && (status === "all" || i.status === status)
    );
    // items arrive newest first, so each group's rows do too.
    const byRepo = new Map<string, ContributionRow[]>();
    for (const item of shown) byRepo.set(item.repo, [...(byRepo.get(item.repo) ?? []), item]);

    const latest = (rows: ContributionRow[]) => rows[0].date;
    const earliest = (rows: ContributionRow[]) => rows[rows.length - 1].date;
    const byRecent = (a: ContributionRow[], b: ContributionRow[]) => latest(b).localeCompare(latest(a));

    const entries = [...byRepo.entries()];
    entries.sort(([, a], [, b]) => {
      switch (sort) {
        case "most":
          return b.length - a.length || byRecent(a, b);
        case "least":
          return a.length - b.length || byRecent(a, b);
        case "newest":
          return byRecent(a, b);
        case "oldest":
          return earliest(a).localeCompare(earliest(b));
      }
    });
    return sort === "oldest"
      ? entries.map(([repo, rows]) => [repo, [...rows].reverse()] as const)
      : entries;
  }, [items, kind, status, sort]);

  const total = groups.reduce((n, [, rows]) => n + rows.length, 0);

  const changeKind = (next: KindFilter) => {
    setKind(next);
    // A status the new kind can't have (an issue is never "merged") resets.
    if (status !== "all" && !STATUSES_FOR[next].includes(status)) setStatus("all");
  };

  return (
    <div>
      <div className="space-y-2">
        <OptionGroup<KindFilter>
          label="type"
          value={kind}
          onChange={changeKind}
          options={[
            { value: "all", label: "all" },
            { value: "pr", label: "pull requests" },
            { value: "issue", label: "issues" },
          ]}
        />
        <OptionGroup<StatusFilter>
          label="status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "all" },
            ...STATUSES_FOR[kind].map((s) => ({ value: s, label: s })),
          ]}
        />
        <OptionGroup<Sort>
          label="sort"
          value={sort}
          onChange={setSort}
          options={[
            { value: "most", label: "most" },
            { value: "least", label: "least" },
            { value: "newest", label: "newest" },
            { value: "oldest", label: "oldest" },
          ]}
        />
      </div>

      <p className="mt-6 mb-3 font-mono text-xs text-zinc-600" aria-live="polite">
        {total} {total === 1 ? "result" : "results"}
        {total > 0 && ` in ${groups.length} ${groups.length === 1 ? "repo" : "repos"}`}
      </p>

      {total === 0 ? (
        <div className="rounded-xl border border-zinc-900 px-4 py-10">
          <p className="text-sm text-foreground-secondary">Nothing matches these filters.</p>
          <button
            type="button"
            onClick={() => { setKind("all"); setStatus("all"); }}
            className="mt-3 py-1 font-mono text-xs text-accent hover:text-accent-secondary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map(([repo, rows]) => (
            <RepoGroup key={repo} repo={repo} rows={rows} />
          ))}
        </div>
      )}
    </div>
  );
}
