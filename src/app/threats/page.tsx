"use client";

import { useMemo, useCallback } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useSimulationStore } from "@/lib/store/simulation-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { simulateThreat } from "@/lib/engine/threat-simulator";
import { DependencyGraph } from "@/components/graphs/DependencyGraph";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import {
  Zap,
  Play,
  Users,
  DollarSign,
  Clock,
  Target,
  AlertTriangle,
} from "lucide-react";

export default function ThreatsPage() {
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const scenarios = useSimulationStore((s) => s.scenarios);
  const results = useSimulationStore((s) => s.results);
  const activeId = useSimulationStore((s) => s.activeScenarioId);
  const setActive = useSimulationStore((s) => s.setActiveScenario);
  const addResult = useSimulationStore((s) => s.addResult);
  const scores = useRoadmapStore((s) => s.scores);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeId),
    [scenarios, activeId]
  );

  const activeResult = useMemo(
    () => results.find((r) => r.scenarioId === activeId),
    [results, activeId]
  );

  const highlightedIds = useMemo(
    () => new Set(activeResult?.affectedAssetIds ?? []),
    [activeResult]
  );

  const runSimulation = useCallback(
    (scenarioId: string) => {
      const scenario = scenarios.find((s) => s.id === scenarioId);
      if (!scenario) return;
      setActive(scenarioId);
      const result = simulateThreat(scenario, assets, deps);
      addResult(result);
    },
    [scenarios, assets, deps, setActive, addResult]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Quantum Threat Scenario Engine</h2>
        <p className="text-sm text-muted-foreground">
          Simulate quantum-era attack scenarios and visualize cascading impact
        </p>
      </div>

      {/* Scenario cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {scenarios.map((scenario) => {
          const result = results.find((r) => r.scenarioId === scenario.id);
          const isActive = activeId === scenario.id;
          return (
            <div
              key={scenario.id}
              className={cn(
                "rounded-xl border bg-card p-4 transition-all",
                isActive
                  ? "border-accent ring-1 ring-accent"
                  : "border-border hover:border-muted-foreground/30"
              )}
            >
              <div className="mb-2 flex items-start justify-between">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium",
                    scenario.quantumCapabilityRequired === "early"
                      ? "bg-critical/10 text-critical"
                      : scenario.quantumCapabilityRequired === "moderate"
                        ? "bg-vulnerable/10 text-vulnerable"
                        : "bg-safe/10 text-safe"
                  )}
                >
                  {scenario.quantumCapabilityRequired} quantum
                </span>
                <span className="text-[10px] text-muted-foreground">
                  ~{scenario.estimatedTimelineYear}
                </span>
              </div>

              <h3 className="text-sm font-semibold leading-tight">
                {scenario.shortName}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground line-clamp-3">
                {scenario.description}
              </p>

              <div className="mt-2 flex flex-wrap gap-1">
                {scenario.targetPrimitives.slice(0, 3).map((p) => (
                  <span
                    key={p}
                    className="rounded bg-muted px-1 py-0.5 text-[9px] font-mono"
                  >
                    {p}
                  </span>
                ))}
              </div>

              <button
                onClick={() => runSimulation(scenario.id)}
                className={cn(
                  "mt-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors",
                  result
                    ? "bg-accent/10 text-accent hover:bg-accent/20"
                    : "bg-critical/10 text-critical hover:bg-critical/20"
                )}
              >
                <Play className="h-3 w-3" />
                {result ? "Re-run Simulation" : "Run Simulation"}
              </button>

              {result && (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Affected</p>
                    <p className="text-sm font-bold tabular-nums text-critical">
                      {result.totalAffectedCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Blast</p>
                    <p className="text-sm font-bold tabular-nums text-vulnerable">
                      {result.blastRadiusPercent}%
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active simulation results */}
      {activeResult && activeScenario && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Simulation Results: {activeScenario.shortName}
          </h3>

          {/* Impact metrics */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <Target className="h-3 w-3" />
                Direct
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {activeResult.directlyAffectedCount}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <Zap className="h-3 w-3" />
                Total Affected
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-critical">
                {activeResult.totalAffectedCount}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <AlertTriangle className="h-3 w-3" />
                Blast Radius
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-vulnerable">
                {activeResult.blastRadiusPercent}%
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <DollarSign className="h-3 w-3" />
                Financial Impact
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-critical">
                {formatCurrency(activeResult.estimatedFinancialImpactUsd)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <Users className="h-3 w-3" />
                Records Exposed
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {formatNumber(activeResult.customerRecordsExposed)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase text-muted-foreground">
                <Clock className="h-3 w-3" />
                Recovery Time
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {activeResult.recoveryTimeDays} days
              </p>
            </div>
          </div>

          {/* Cascade graph */}
          <div>
            <h4 className="mb-2 text-sm font-medium text-muted-foreground">
              Impact Cascade Visualization
            </h4>
            <DependencyGraph
              assets={assets}
              dependencies={deps}
              scores={scores}
              highlightedAssetIds={highlightedIds}
              height="500px"
            />
          </div>
        </div>
      )}
    </div>
  );
}
