"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOutIcon } from "lucide-react"

import type { User } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const PAGES = [
  { href: "/admin", label: "Approvals" },
  { href: "/admin/quarantine", label: "Quarantined chunks" },
]

// The top of every front desk page: the title, who is signed in, and a link
// to each front desk page.
export function AdminHeader({
  user,
  onLogout,
  icon,
  title,
  badge,
}: {
  user: User
  onLogout: () => void
  icon: ReactNode
  title: ReactNode
  badge?: ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="shrink-0 border-b">
      <header className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 font-semibold">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            {icon}
          </span>
          <h1 className="truncate">{title}</h1>
          {badge}
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm text-muted-foreground">
            {user.full_name}
          </span>
          <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground capitalize">
            {user.role}
          </span>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOutIcon />
            Log out
          </Button>
        </div>
      </header>

      <nav
        aria-label="Front desk pages"
        className="flex gap-1 px-4 pb-2 sm:px-6"
      >
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            aria-current={pathname === page.href ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
              pathname === page.href &&
                "bg-accent font-medium text-accent-foreground"
            )}
          >
            {page.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
