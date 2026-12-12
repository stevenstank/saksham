import { format } from "date-fns";
import data from "@/content/oss/contributions.json";

// Everything here is derived from content/oss/contributions.json, which
// scripts/sync-oss.mjs writes from the GitHub API. Nothing is entered by hand.

export type Kind = "pr" | "issue";
export type Status = "merged" | "open" | "closed" | "resolved";

export interface Contribution {
  repo: string;
  number: number;
  title: string;
  kind: Kind;
  status: Status;
  draft: boolean;
  url: string;
  createdAt: string;
  closedAt: string | null;
  mergedAt: string | null;
}

/** A contribution with its date already formatted on the server, so the
 *  client never formats dates and cannot disagree with the server's markup. */
export interface ContributionRow extends Contribution {
  /** When it was merged, resolved or closed; otherwise when it was opened. */
  date: string;
  formattedDate: string;
}

const contributions = data.contributions as Contribution[];

function eventDate(c: Contribution): string {
  return c.mergedAt ?? c.closedAt ?? c.createdAt;
}

export function getContributions(): ContributionRow[] {
  return contributions
    .map((c) => {
      const date = eventDate(c);
      return { ...c, date, formattedDate: format(new Date(date), "MMM d, yyyy") };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getOssStats() {
  const prs = contributions.filter((c) => c.kind === "pr");
  return {
    merged: prs.filter((c) => c.status === "merged").length,
    openPrs: prs.filter((c) => c.status === "open").length,
    prs: prs.length,
    issues: contributions.filter((c) => c.kind === "issue").length,
    repos: new Set(contributions.map((c) => c.repo)).size,
  };
}

export const ossSyncedAt = format(new Date(data.syncedAt), "MMM d, yyyy");
