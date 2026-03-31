"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Server,
  ShieldAlert,
  ArrowUpDown,
  Map,
  Monitor,
  Settings,
  Shield,
} from "lucide-react";

const navItems = [
  { href: "/executive", label: "Executive View", icon: LayoutDashboard },
  { href: "/technical", label: "Technical View", icon: Monitor },
  { href: "/inventory", label: "Asset Inventory", icon: Server },
  { href: "/threats", label: "Threat Scenarios", icon: ShieldAlert },
  { href: "/migration", label: "Migration Priority", icon: ArrowUpDown },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center gap-3 border-b border-border px-5">
        <Shield className="h-7 w-7 text-accent" />
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-tight text-foreground">
            PQC Workbench
          </span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Bank-Scale
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent/10 text-accent"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-4">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Post-Quantum Readiness
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          NIST FIPS 203/204/205
        </div>
      </div>
    </aside>
  );
}
