"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/inbox", label: "Inbox" },
  { href: "/trends", label: "Trends" },
  { href: "/ask", label: "Ask EchoForm" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
];

export const roleLabel: Record<Role, string> = { ADMIN: "Admin", ANALYST: "Analyst", VIEWER: "Viewer" };

export function Nav({ name, role, workspace }: { name: string; role: Role; workspace: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 pt-3 sm:px-6 lg:h-16 lg:flex-nowrap lg:pt-0">
        <Link href="/dashboard" className="-my-1 rounded-lg py-1.5">
          <Logo />
        </Link>

        <nav
          aria-label="Main"
          className="order-3 -mx-4 mt-2 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] lg:order-none lg:mx-0 lg:mt-0 lg:w-auto lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-[background-color,color] duration-150",
                  active ? "bg-surface text-ink ring-1 ring-hairline" : "text-ink-muted hover:bg-surface/70 hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right lg:block">
            <p className="text-sm font-medium leading-tight text-ink">{name}</p>
            <p className="text-xs leading-tight text-ink-subtle">{workspace}</p>
          </div>
          <Badge tone="info">{roleLabel[role]}</Badge>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="-mr-2 rounded-lg px-2.5 py-2.5 text-sm font-medium text-ink-muted transition-[background-color,color] duration-150 hover:bg-surface-2 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
