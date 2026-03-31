"use client";

import { useMemo, useState } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import {
  MigrationCategory,
  MIGRATION_LABELS,
  CATEGORY_LABELS,
} from "@/lib/models/enums";
import type { AssetCategory, QuantumVulnerability } from "@/lib/models/enums";
import { VULNERABILITY_COLORS } from "@/lib/models/enums";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle, Clock, Ban } from "lucide-react";

const columnConfig: Record<
  MigrationCategory,
  { label: string; color: string; bg: string; icon: typeof AlertTriangle }
> = {
  [MigrationCategory.MIGRATE_NOW]: {
    label: "Migrate Now",
    color: "text-critical",
    bg: "border-critical/30",
    icon: AlertTriangle,
  },
  [MigrationCategory.HYBRIDIZE_FIRST]: {
    label: "Hybridize First",
    color: "text-vulnerable",
    bg: "border-vulnerable/30",
    icon: ArrowRight,
  },
  [MigrationCategory.MONITOR]: {
    label: "Monitor / Low Urgency",
    color: "text-safe",
    bg: "border-safe/30",
    icon: Clock,
  },
  [MigrationCategory.BLOCKED]: {
    label: "Blocked by Dependency",
    color: "text-blocked",
    bg: "border-blocked/30",
    icon: Ban,
  },
};

export default function MigrationPage() {
  const assets = useInventoryStore((s) => s.assets);
  const scores = useRoadmapStore((s) => s.scores);
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);

  const assetMap = useMemo(
    () => new Map(assets.map((a) => [a.id, a])),
    [assets]
  );

  const columns = useMemo(() => {
    const groups: Record<MigrationCategory, typeof scores> = {
      [MigrationCategory.MIGRATE_NOW]: [],
      [MigrationCategory.HYBRIDIZE_FIRST]: [],
      [MigrationCategory.MONITOR]: [],
      [MigrationCategory.BLOCKED]: [],
    };
    for (const s of scores) {
      groups[s.category]?.push(s);
    }
    // Sort each group by composite score desc
    for (const key of Object.keys(groups) as MigrationCategory[]) {
      groups[key].sort((a, b) => b.compositeScore - a.compositeScore);
    }
    return groups;
  }, [scores]);

  const selectedScore = useMemo(
    () => scores.find((s) => s.assetId === selectedAsset),
    [scores, selectedAsset]
  );

  const selectedAssetData = selectedAsset ? assetMap.get(selectedAsset) : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Migration Prioritization</h2>
        <p className="text-sm text-muted-foreground">
          {scores.length} assets scored and categorized by migration urgency
        </p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-4 gap-4">
        {(Object.keys(columnConfig) as MigrationCategory[]).map((cat) => {
          const cfg = columnConfig[cat];
          const Icon = cfg.icon;
          const count = columns[cat].length;
          return (
            <div
              key={cat}
              className={cn(
                "rounded-lg border bg-card p-4",
                cfg.bg
              )}
            >
              <div className="flex items-center gap-2">
                <Icon className={cn("h-4 w-4", cfg.color)} />
                <span className={cn("text-sm font-semibold", cfg.color)}>
                  {cfg.label}
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">{count}</p>
              <p className="text-xs text-muted-foreground">
                {((count / scores.length) * 100).toFixed(0)}% of assets
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-6">
        {/* Kanban columns */}
        <div className="grid flex-1 grid-cols-4 gap-4">
          {(Object.keys(columnConfig) as MigrationCategory[]).map((cat) => {
            const cfg = columnConfig[cat];
            return (
              <div key={cat} className="space-y-2">
                <div className={cn("text-xs font-semibold uppercase tracking-wider", cfg.color)}>
                  {cfg.label} ({columns[cat].length})
                </div>
                <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
                  {columns[cat].map((score) => {
                    const asset = assetMap.get(score.assetId);
                    if (!asset) return null;
                    return (
                      <button
                        key={score.assetId}
                        onClick={() => setSelectedAsset(score.assetId)}
                        className={cn(
                          "w-full rounded-lg border bg-card p-3 text-left transition-all hover:bg-muted/30",
                          selectedAsset === score.assetId
                            ? "border-accent ring-1 ring-accent"
                            : "border-border"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-medium leading-tight">
                            {asset.name}
                          </span>
                          <span className="ml-1 shrink-0 text-xs font-mono font-bold tabular-nums text-accent">
                            {score.compositeScore.toFixed(0)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground">
                            {CATEGORY_LABELS[asset.category as AssetCategory]}
                          </span>
                          <span
                            className={cn(
                              "text-[10px]",
                              VULNERABILITY_COLORS[asset.quantumVulnerability as QuantumVulnerability]
                            )}
                          >
                            {asset.quantumVulnerability}
                          </span>
                        </div>
                        <div className="mt-1.5 flex gap-1">
                          {asset.cryptoPrimitives.slice(0, 2).map((p) => (
                            <span
                              key={p}
                              className="rounded bg-muted px-1 py-0.5 text-[9px] font-mono"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selectedScore && selectedAssetData && (
          <div className="w-80 shrink-0 rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold">{selectedAssetData.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {selectedAssetData.description}
            </p>

            <div className="mt-4 space-y-3">
              {[
                { label: "Quantum Exposure", value: selectedScore.quantumExposure },
                { label: "Data Longevity", value: selectedScore.dataLongevityRisk },
                { label: "Blast Radius", value: selectedScore.blastRadius },
                { label: "Op. Criticality", value: selectedScore.operationalCriticality },
                { label: "Regulatory", value: selectedScore.regulatorySensitivity },
                { label: "Customer Trust", value: selectedScore.customerTrustImpact },
                { label: "Complexity", value: selectedScore.migrationComplexity },
                { label: "Vendor Lock-in", value: selectedScore.vendorLockIn },
              ].map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">{f.label}</span>
                    <span className="tabular-nums font-mono">{f.value}</span>
                  </div>
                  <div className="mt-0.5 h-1 w-full rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        f.value >= 70
                          ? "bg-critical"
                          : f.value >= 40
                            ? "bg-vulnerable"
                            : "bg-safe"
                      )}
                      style={{ width: `${f.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <div className="flex justify-between text-sm font-semibold">
                <span>Composite</span>
                <span className="text-accent tabular-nums">
                  {selectedScore.compositeScore.toFixed(1)}
                </span>
              </div>
            </div>

            <Link
              href={`/inventory/${selectedAssetData.id}`}
              className="mt-4 block rounded-lg bg-accent/10 px-3 py-2 text-center text-xs font-medium text-accent hover:bg-accent/20"
            >
              View Full Details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
