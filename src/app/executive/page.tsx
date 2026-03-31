"use client";

import { useMemo } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { useSimulationStore } from "@/lib/store/simulation-store";
import { KPICard } from "@/components/cards/KPICard";
import { MigrationProgress } from "@/components/charts/MigrationProgress";
import { CostOfDelayChart } from "@/components/charts/CostOfDelayChart";
import { RiskHeatmap } from "@/components/charts/RiskHeatmap";
import { CryptoUsageSankey } from "@/components/charts/CryptoUsageSankey";
import {
  MigrationCategory,
  QuantumVulnerability,
  CATEGORY_LABELS,
} from "@/lib/models/enums";
import type { AssetCategory } from "@/lib/models/enums";
import { formatCurrency, formatPercent } from "@/lib/utils";
import {
  ShieldAlert,
  Server,
  TrendingUp,
  AlertTriangle,
  DollarSign,
} from "lucide-react";
import { computeCostOfDelay } from "@/lib/engine/cost-of-delay";
import Link from "next/link";

export default function ExecutivePage() {
  const assets = useInventoryStore((s) => s.assets);
  const scores = useRoadmapStore((s) => s.scores);
  const scenarios = useSimulationStore((s) => s.scenarios);

  const stats = useMemo(() => {
    const total = assets.length;
    const vulnerable = assets.filter(
      (a) => a.quantumVulnerability === QuantumVulnerability.CRITICAL
    ).length;
    const migrateNow = scores.filter(
      (s) => s.category === MigrationCategory.MIGRATE_NOW
    ).length;
    const blocked = scores.filter(
      (s) => s.category === MigrationCategory.BLOCKED
    ).length;
    const safe = assets.filter(
      (a) => a.quantumVulnerability === QuantumVulnerability.SAFE
    ).length;

    const costData = computeCostOfDelay(assets, 36);
    const costAt3Years = costData[costData.length - 1]?.cumulativeRiskUsd ?? 0;

    return {
      total,
      vulnerable,
      vulnerablePercent: (vulnerable / total) * 100,
      migrateNow,
      blocked,
      safe,
      safePercent: (safe / total) * 100,
      costAt3Years,
    };
  }, [assets, scores]);

  const topExposed = useMemo(() => {
    const scoreMap = new Map(scores.map((s) => [s.assetId, s]));
    return [...assets]
      .filter((a) => a.quantumVulnerability === QuantumVulnerability.CRITICAL)
      .sort((a, b) => {
        const sa = scoreMap.get(a.id)?.compositeScore ?? 0;
        const sb = scoreMap.get(b.id)?.compositeScore ?? 0;
        return sb - sa;
      })
      .slice(0, 8)
      .map((a) => ({
        asset: a,
        score: scoreMap.get(a.id),
      }));
  }, [assets, scores]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KPICard
          title="Total Assets"
          value={stats.total}
          subtitle="Across all categories"
          icon={Server}
          color="accent"
        />
        <KPICard
          title="Quantum Vulnerable"
          value={`${stats.vulnerable}`}
          subtitle={formatPercent(stats.vulnerablePercent) + " of assets"}
          icon={ShieldAlert}
          color="critical"
        />
        <KPICard
          title="Migrate Now"
          value={stats.migrateNow}
          subtitle="Highest urgency"
          icon={AlertTriangle}
          color="critical"
        />
        <KPICard
          title="Migration Progress"
          value={formatPercent(stats.safePercent)}
          subtitle={`${stats.safe} assets quantum-safe`}
          icon={TrendingUp}
          color="safe"
        />
        <KPICard
          title="3-Year Cost of Delay"
          value={formatCurrency(stats.costAt3Years)}
          subtitle="Cumulative risk exposure"
          icon={DollarSign}
          color="vulnerable"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Risk Heatmap */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Risk Heatmap: Categories vs Threat Scenarios
          </h3>
          <RiskHeatmap assets={assets} scenarios={scenarios} />
        </div>

        {/* Cost of Delay */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Cumulative Cost of Delay (36 months)
          </h3>
          <CostOfDelayChart assets={assets} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Migration Progress by Category */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Migration Status by Asset Category
          </h3>
          <MigrationProgress assets={assets} scores={scores} />
        </div>

        {/* Crypto Primitive Usage */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Cryptographic Primitive Usage
          </h3>
          <CryptoUsageSankey assets={assets} />
        </div>
      </div>

      {/* Top Exposed Assets */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Most Exposed Assets
        </h3>
        <div className="space-y-2">
          {topExposed.map(({ asset, score }, i) => (
            <Link
              key={asset.id}
              href={`/inventory/${asset.id}`}
              className="flex items-center justify-between rounded-lg border border-border bg-background p-3 transition-colors hover:bg-muted/30"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-critical/10 text-xs font-bold text-critical">
                  {i + 1}
                </span>
                <div>
                  <span className="text-sm font-medium">{asset.name}</span>
                  <span className="ml-2 text-[10px] text-muted-foreground">
                    {CATEGORY_LABELS[asset.category as AssetCategory]}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex gap-1">
                  {asset.cryptoPrimitives.slice(0, 2).map((p) => (
                    <span
                      key={p}
                      className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-mono"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <span className="w-12 text-right font-mono text-sm font-bold tabular-nums text-critical">
                  {score?.compositeScore.toFixed(1)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
