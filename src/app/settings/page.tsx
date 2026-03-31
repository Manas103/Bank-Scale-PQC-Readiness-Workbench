"use client";

import { useCallback, useRef } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useSimulationStore } from "@/lib/store/simulation-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { loadSeedData } from "@/lib/seed/loader";
import { scoreAllAssets } from "@/lib/engine/scoring";
import { Download, Upload, RotateCcw, Database, Shield, Info } from "lucide-react";

export default function SettingsPage() {
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const vendors = useInventoryStore((s) => s.vendors);
  const scenarios = useSimulationStore((s) => s.scenarios);
  const results = useSimulationStore((s) => s.results);
  const scores = useRoadmapStore((s) => s.scores);
  const roadmap = useRoadmapStore((s) => s.roadmap);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportAll = useCallback(() => {
    const data = {
      exportedAt: new Date().toISOString(),
      version: "1.0.0",
      assets,
      dependencies: deps,
      vendors,
      scenarios,
      simulationResults: results,
      scores,
      roadmap,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pqc-workbench-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [assets, deps, vendors, scenarios, results, scores, roadmap]);

  const importData = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (data.assets) useInventoryStore.getState().setAssets(data.assets);
          if (data.dependencies)
            useInventoryStore.getState().setDependencies(data.dependencies);
          if (data.vendors)
            useInventoryStore.getState().setVendors(data.vendors);
          if (data.scenarios)
            useSimulationStore.getState().setScenarios(data.scenarios);
          if (data.simulationResults)
            useSimulationStore.getState().setResults(data.simulationResults);
          if (data.scores) useRoadmapStore.getState().setScores(data.scores);
          if (data.roadmap) useRoadmapStore.getState().setRoadmap(data.roadmap);
          alert("Data imported successfully");
        } catch {
          alert("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    },
    []
  );

  const resetToSeed = useCallback(() => {
    useInventoryStore.getState().setLoaded(false);
    useSimulationStore.getState().setResults([]);
    useSimulationStore.getState().setActiveScenario(null);
    useRoadmapStore.getState().setRoadmap(null as unknown as never);
    loadSeedData().then(() => {
      const state = useInventoryStore.getState();
      const newScores = scoreAllAssets(state.assets, state.dependencies);
      useRoadmapStore.getState().setScores(newScores);
    });
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage workbench data and configuration
        </p>
      </div>

      {/* Data Stats */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Database className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">Current Data</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-muted p-3">
            <p className="text-lg font-bold tabular-nums">{assets.length}</p>
            <p className="text-[10px] text-muted-foreground">Assets</p>
          </div>
          <div className="rounded-lg bg-muted p-3">
            <p className="text-lg font-bold tabular-nums">{deps.length}</p>
            <p className="text-[10px] text-muted-foreground">Dependencies</p>
          </div>
          <div className="rounded-lg bg-muted p-3">
            <p className="text-lg font-bold tabular-nums">{vendors.length}</p>
            <p className="text-[10px] text-muted-foreground">Vendors</p>
          </div>
          <div className="rounded-lg bg-muted p-3">
            <p className="text-lg font-bold tabular-nums">{scores.length}</p>
            <p className="text-[10px] text-muted-foreground">Scores</p>
          </div>
        </div>
      </div>

      {/* Export/Import */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">Data Management</h3>
        </div>
        <div className="space-y-3">
          <button
            onClick={exportAll}
            className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:bg-muted/30"
          >
            <Download className="h-4 w-4 text-accent" />
            <div className="text-left">
              <p className="font-medium">Export All Data</p>
              <p className="text-[10px] text-muted-foreground">
                Download complete workbench state as JSON
              </p>
            </div>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:bg-muted/30"
          >
            <Upload className="h-4 w-4 text-accent" />
            <div className="text-left">
              <p className="font-medium">Import Data</p>
              <p className="text-[10px] text-muted-foreground">
                Load a previously exported JSON file
              </p>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={importData}
            className="hidden"
          />

          <button
            onClick={resetToSeed}
            className="flex w-full items-center gap-3 rounded-lg border border-critical/30 p-3 text-sm transition-colors hover:bg-critical/5"
          >
            <RotateCcw className="h-4 w-4 text-critical" />
            <div className="text-left">
              <p className="font-medium text-critical">Reset to Seed Data</p>
              <p className="text-[10px] text-muted-foreground">
                Discard all changes and reload default data
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* About */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Info className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">About</h3>
        </div>
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>
            <strong className="text-foreground">Bank-Scale PQC Readiness Workbench</strong>{" "}
            is an interactive platform for mapping cryptographic dependencies, simulating
            quantum-era threats, and generating post-quantum migration roadmaps.
          </p>
          <p>
            Aligned with NIST FIPS 203/204/205 standards and FS-ISAC
            post-quantum transition guidance.
          </p>
          <p className="font-mono text-[10px]">Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
