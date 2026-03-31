"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  color?: "safe" | "vulnerable" | "critical" | "accent" | "hybrid";
}

const colorClasses = {
  safe: "text-safe",
  vulnerable: "text-vulnerable",
  critical: "text-critical",
  accent: "text-accent",
  hybrid: "text-hybrid",
};

const bgClasses = {
  safe: "bg-safe/10",
  vulnerable: "bg-vulnerable/10",
  critical: "bg-critical/10",
  accent: "bg-accent/10",
  hybrid: "bg-hybrid/10",
};

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "accent",
}: KPICardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <p
            className={cn(
              "mt-2 text-3xl font-bold tabular-nums",
              colorClasses[color]
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn("rounded-lg p-2.5", bgClasses[color])}>
          <Icon className={cn("h-5 w-5", colorClasses[color])} />
        </div>
      </div>
    </div>
  );
}
