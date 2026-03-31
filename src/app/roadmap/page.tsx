"use client";

import { useMemo, useCallback } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { generateRoadmap } from "@/lib/engine/roadmap-generator";
import { cn, formatNumber } from "@/lib/utils";
import { CATEGORY_LABELS, MIGRATION_LABELS } from "@/lib/models/enums";
import type { AssetCategory, MigrationCategory } from "@/lib/models/enums";
import { Calendar, Play, Download, AlertTriangle, Clock, Wrench } from "lucide-react";

const actionColors: Record<string, string> = {
  migrate_to_pqc: "bg-critical/20 text-critical border-critical/30",
  deploy_hybrid: "bg-vulnerable/20 text-vulnerable border-vulnerable/30",
  upgrade_library: "bg-hybrid/20 text-hybrid border-hybrid/30",
  replace_cert: "bg-accent/20 text-accent border-accent/30",
  vendor_engagement: "bg-blocked/20 text-blocked border-blocked/30",
  audit_only: "bg-safe/20 text-safe border-safe/30",
};

const actionLabels: Record<string, string> = {
  migrate_to_pqc: "Migrate to PQC",
  deploy_hybrid: "Deploy Hybrid",
  upgrade_library: "Upgrade Library",
  replace_cert: "Replace Certificate",
  vendor_engagement: "Vendor Engagement",
  audit_only: "Audit Only",
};

export default function RoadmapPage() {
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const scores = useRoadmapStore((s) => s.scores);
  const roadmap = useRoadmapStore((s) => s.roadmap);
  const config = useRoadmapStore((s) => s.config);
  const setRoadmap = useRoadmapStore((s) => s.setRoadmap);
  const setConfig = useRoadmapStore((s) => s.setConfig);

  const assetMap = useMemo(
    () => new Map(assets.map((a) => [a.id, a])),
    [assets]
  );

  const generate = useCallback(() => {
    const rm = generateRoadmap(assets, scores, deps, config);
    setRoadmap(rm);
  }, [assets, scores, deps, config, setRoadmap]);

  const exportRoadmap = useCallback(() => {
    if (!roadmap) return;
    const blob = new Blob([JSON.stringify(roadmap, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pqc-roadmap-${roadmap.generatedAt.split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [roadmap]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold">Crypto-Agility Roadmap</h2>
          <p className="text-sm text-muted-foreground">
            Generate a phased migration plan based on priority scores and
            dependency ordering
          </p>
        </div>
        <div className="flex gap-2">
          {roadmap && (
            <button
              onClick={exportRoadmap}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          )}
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent/90"
          >
            <Play className="h-3.5 w-3.5" />
            Generate Roadmap
          </button>
        </div>
      </div>

      {/* Config */}
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-card p-4">
        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Start Date
          </label>
          <input
            type="date"
            value={config.startDate}
            onChange={(e) => setConfig({ startDate: e.target.value })}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Resource Capacity (days/month)
          </label>
          <input
            type="number"
            value={config.resourceCapacityDaysPerMonth}
            onChange={(e) =>
              setConfig({
                resourceCapacityDaysPerMonth: parseInt(e.target.value) || 60,
              })
            }
            className="w-24 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Risk Tolerance
          </label>
          <select
            value={config.riskTolerance}
            onChange={(e) =>
              setConfig({
                riskTolerance: e.target.value as "low" | "medium" | "high",
              })
            }
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* Roadmap timeline */}
      {roadmap && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Total Assets</p>
              <p className="text-xl font-bold tabular-nums">{roadmap.summary.totalAssets}</p>
            </div>
            <div className="rounded-lg border border-critical/30 bg-card p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Migrate Now</p>
              <p className="text-xl font-bold tabular-nums text-critical">
                {roadmap.summary.migrateNow}
              </p>
            </div>
            <div className="rounded-lg border border-vulnerable/30 bg-card p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Hybridize</p>
              <p className="text-xl font-bold tabular-nums text-vulnerable">
                {roadmap.summary.hybridize}
              </p>
            </div>
            <div className="rounded-lg border border-blocked/30 bg-card p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Blocked</p>
              <p className="text-xl font-bold tabular-nums text-blocked">
                {roadmap.summary.blocked}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Total Effort</p>
              <p className="text-xl font-bold tabular-nums">
                {formatNumber(roadmap.summary.estimatedTotalEffortDays)}d
              </p>
            </div>
          </div>

          {/* Phases */}
          {roadmap.phases.map((phase) => (
            <div
              key={phase.phase}
              className="rounded-xl border border-border bg-card"
            >
              <div className="flex items-center justify-between border-b border-border p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-accent" />
                  <div>
                    <h3 className="text-sm font-bold uppercase">
                      {phase.phase} Phase
                    </h3>
                    <p className="text-[10px] text-muted-foreground">
                      {phase.startDate} to {phase.endDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Wrench className="h-3 w-3" />
                    {phase.assets.length} items
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    ~{phase.estimatedDisruptionHours}h disruption
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      phase.rolloutRisk === "high"
                        ? "bg-critical/10 text-critical"
                        : phase.rolloutRisk === "medium"
                          ? "bg-vulnerable/10 text-vulnerable"
                          : "bg-safe/10 text-safe"
                    )}
                  >
                    {phase.rolloutRisk} risk
                  </span>
                </div>
              </div>

              {phase.blockers.length > 0 && (
                <div className="border-b border-border bg-critical/5 px-4 py-2">
                  <div className="flex items-center gap-2 text-xs text-critical">
                    <AlertTriangle className="h-3 w-3" />
                    Blocked: {phase.blockers.map((b) => assetMap.get(b)?.name ?? b).join(", ")}
                  </div>
                </div>
              )}

              <div className="divide-y divide-border">
                {phase.assets.map((item) => {
                  const asset = assetMap.get(item.assetId);
                  return (
                    <div
                      key={item.assetId}
                      className="flex items-center justify-between px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "rounded border px-2 py-0.5 text-[10px] font-medium",
                            actionColors[item.action] || "bg-muted text-foreground"
                          )}
                        >
                          {actionLabels[item.action] || item.action}
                        </span>
                        <div>
                          <span className="text-xs font-medium">
                            {asset?.name ?? item.assetId}
                          </span>
                          {asset && (
                            <span className="ml-2 text-[10px] text-muted-foreground">
                              {CATEGORY_LABELS[asset.category as AssetCategory]}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="font-mono tabular-nums">
                          {item.estimatedEffortDays}d
                        </span>
                        <span className="max-w-[200px] truncate text-[10px]">
                          {item.targetPrimitive}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {phase.assets.length === 0 && (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    No items scheduled for this phase
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!roadmap && (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border">
          <div className="text-center">
            <Calendar className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Click "Generate Roadmap" to create a phased migration plan
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
