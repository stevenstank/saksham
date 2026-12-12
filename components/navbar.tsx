"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Projects", href: "/projects" },
  { name: "Open source", href: "/oss" },
  { name: "Blog", href: "/blog" },
  { name: "Experience", href: "/experience" },
];

/** /blog/some-post still marks Blog as the current section. */
function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const linkBase =
  "text-sm transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);

  // Back/forward navigation doesn't go through the menu links' onClick, so
  // close the menu whenever the route changes underneath it.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <nav
      className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-zinc-900/60"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-4xl px-6 sm:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="font-mono text-sm text-foreground hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            saksham
          </Link>

          <div className="hidden md:flex md:items-center md:gap-8">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(linkBase, "relative py-1", active ? "text-foreground" : "text-foreground-secondary")}
                  aria-current={active ? "page" : undefined}
                >
                  {item.name}
                  {active && <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-accent" />}
                </Link>
              );
            })}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden -mr-2.5 text-foreground-secondary hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded p-2.5 transition-colors"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {isOpen && (
          <div id="mobile-menu" className="md:hidden pb-4 flex flex-col">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(linkBase, "text-base py-3", active ? "text-foreground" : "text-foreground-secondary")}
                  aria-current={active ? "page" : undefined}
                >
                  {active && <span className="text-accent mr-2" aria-hidden="true">›</span>}
                  {item.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
