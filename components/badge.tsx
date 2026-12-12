import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

/** A static label (tags, stack). It is not interactive, so it has no hover state. */
export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 font-mono text-xs rounded-md border border-zinc-800 text-foreground-secondary",
        className
      )}
    >
      {children}
    </span>
  );
}
