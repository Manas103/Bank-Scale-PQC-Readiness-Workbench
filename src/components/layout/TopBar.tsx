"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Monitor } from "lucide-react";

export function TopBar() {
  const pathname = usePathname();
  const isExec = pathname === "/executive";
  const isTech = pathname === "/technical";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur-sm">
      <h1 className="text-lg font-semibold text-foreground">
        {getPageTitle(pathname)}
      </h1>

      <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
        <Link
          href="/executive"
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            isExec
              ? "bg-accent text-white"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Executive
        </Link>
        <Link
          href="/technical"
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            isTech
              ? "bg-accent text-white"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Monitor className="h-3.5 w-3.5" />
          Technical
        </Link>
      </div>
    </header>
  );
}

function getPageTitle(pathname: string | null): string {
  if (!pathname) return "PQC Readiness Workbench";
  const titles: Record<string, string> = {
    "/executive": "Executive Dashboard",
    "/technical": "Technical Drill-Down",
    "/inventory": "Cryptographic Asset Inventory",
    "/threats": "Quantum Threat Scenario Engine",
    "/migration": "Migration Prioritization",
    "/roadmap": "Crypto-Agility Roadmap",
    "/settings": "Settings",
  };
  return titles[pathname] || "PQC Readiness Workbench";
}
