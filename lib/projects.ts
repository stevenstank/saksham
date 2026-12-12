export interface Project {
  title: string;
  description: string;
  /** One line for the home page list: what it is, in the most specific terms. */
  summary: string;
  github: string;
  tech: string[];
  status: string;
  /** Renders the larger, accent-bordered treatment with the highlights grid. */
  featured?: boolean;
  /** Label shown next to the status on featured projects. */
  category?: string;
  /** Short engineering notes shown only on featured projects. */
  highlights?: { label: string; detail: string }[];
  /** Link to a long-form writeup on the blog. */
  writeup?: { href: string; label: string };
}

/** The element id of a project's card on /projects. */
export function projectId(project: Project): string {
  return project.title.toLowerCase();
}

export const projects: Project[] = [
  {
    title: "Aether",
    description:
      "A compiler for a subset of Go, written in Go. It produces static Linux x86-64 executables through its own IR, SSA optimizer, register allocator, amd64 backend and runtime, with a conservative garbage collector and goroutines.",
    summary:
      "Go-subset compiler to static x86-64 Linux binaries. Own IR, SSA optimizer, register allocator, runtime and GC.",
    github: "https://github.com/stevenstank/aether",
    tech: ["Go 1.26", "Stdlib only", "Compilers", "SSA", "x86-64", "GNU as/ld"],
    status: "Built",
    featured: true,
    category: "Compilers / Go",
    writeup: {
      href: "/blog/building-aether-inside-a-go-compiler",
      label: "Read the writeup",
    },
  },
  {
    title: "Atlas",
    description:
      "An explicit-state model checker and assignment optimizer in Go. It checks safety invariants on models written against its API, produces shortest counterexample traces, and solves assignment problems with branch-and-bound. A CLI runs registered models and problems with text or JSON reports and distinct exit codes.",
    summary:
      "Explicit-state model checker with shortest counterexample traces, plus a branch-and-bound assignment solver.",
    github: "https://github.com/stevenstank/atlas",
    tech: ["Go 1.26", "Stdlib only", "Model Checking", "Branch-and-Bound", "CLI"],
    status: "Completed",
    featured: true,
    category: "Systems Engineering / Go",
    writeup: {
      href: "/blog/building-atlas-inside-a-go-model-checker",
      label: "Read the writeup",
    },
  },
  {
    title: "Forge",
    description:
      "A container runtime built from scratch in Go using Linux primitives and raw kernel interfaces.",
    summary:
      "Container runtime from scratch on Linux namespaces, cgroups v2, netlink and raw syscalls.",
    github: "https://github.com/stevenstank/forge",
    tech: ["Go", "Linux Namespaces", "cgroups v2", "netlink", "OCI Images", "Syscalls"],
    status: "Built",
    featured: true,
    writeup: {
      href: "/blog/inside-forge-container-runtime-from-scratch",
      label: "Read the writeup",
    },
  },
  {
    title: "Bolt",
    description:
      "Redis-inspired in-memory database written in Go. Currently exploring persistence, networking and distributed systems while building it.",
    summary: "Redis-inspired in-memory database that speaks the Redis protocol.",
    github: "https://github.com/stevenstank/bolt",
    tech: ["Go", "Redis Protocol", "Distributed Systems"],
    status: "Built",
    writeup: {
      href: "/blog/why-i-built-my-own-redis",
      label: "Read the writeup",
    },
  },
  {
    title: "Dispatch",
    description:
      "Distributed task runner built in Go with workers, coordinators and concurrent execution.",
    summary: "Distributed task runner with workers, coordinators and concurrent execution.",
    github: "https://github.com/stevenstank/dispatch",
    tech: ["Go", "Concurrency", "Task Queue"],
    status: "Built",
  },
  {
    title: "SaksGram",
    description:
      "A social media platform built to explore authentication, real-time interactions and modern full-stack architecture.",
    summary: "Social platform for exploring auth, real-time interactions and full-stack architecture.",
    github: "https://github.com/stevenstank/saks-gram",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Real-time"],
    status: "Built",
  },
];
