import type { CryptoAsset } from "@/lib/models/asset";
import type { Dependency } from "@/lib/models/dependency";
import { MigrationCategory, PqcReplacement } from "@/lib/models/enums";
import type { MigrationScore } from "@/lib/models/score";
import type {
  Roadmap,
  RoadmapConfig,
  RoadmapItem,
  RoadmapPhase,
} from "@/lib/models/roadmap";
import { PRIMITIVE_DATABASE } from "@/lib/utils/crypto-primitives";
import type { CryptoPrimitive } from "@/lib/models/enums";

function topologicalSort(
  assets: CryptoAsset[],
  deps: Dependency[]
): string[] {
  const inDegree: Record<string, number> = {};
  const adjList: Record<string, string[]> = {};
  const assetIds = new Set(assets.map((a) => a.id));

  for (const a of assets) {
    inDegree[a.id] = 0;
    adjList[a.id] = [];
  }

  for (const d of deps) {
    if (assetIds.has(d.sourceId) && assetIds.has(d.targetId)) {
      adjList[d.targetId].push(d.sourceId);
      inDegree[d.sourceId] = (inDegree[d.sourceId] || 0) + 1;
    }
  }

  const queue = Object.keys(inDegree).filter((id) => inDegree[id] === 0);
  const sorted: string[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    sorted.push(node);
    for (const neighbor of adjList[node] || []) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) {
        queue.push(neighbor);
      }
    }
  }

  // Add any remaining nodes (cycles)
  for (const a of assets) {
    if (!sorted.includes(a.id)) {
      sorted.push(a.id);
    }
  }

  return sorted;
}

function estimateEffort(asset: CryptoAsset): number {
  const base = asset.migrationDifficulty * 1.5;
  const depPenalty = asset.dependsOn.length * 0.5;
  return Math.ceil(base + depPenalty);
}

function getPqcTarget(asset: CryptoAsset): PqcReplacement {
  for (const p of asset.cryptoPrimitives) {
    const info = PRIMITIVE_DATABASE[p as CryptoPrimitive];
    if (info && info.replacement !== PqcReplacement.NOT_VULNERABLE) {
      return info.replacement;
    }
  }
  return PqcReplacement.NOT_VULNERABLE;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function generateRoadmap(
  assets: CryptoAsset[],
  scores: MigrationScore[],
  deps: Dependency[],
  config: RoadmapConfig
): Roadmap {
  const topoOrder = topologicalSort(assets, deps);

  const scoreMap = new Map(scores.map((s) => [s.assetId, s]));
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const migrateNow = scores.filter(
    (s) => s.category === MigrationCategory.MIGRATE_NOW
  );
  const hybridize = scores.filter(
    (s) => s.category === MigrationCategory.HYBRIDIZE_FIRST
  );
  const blocked = scores.filter(
    (s) => s.category === MigrationCategory.BLOCKED
  );

  const phase30Items: RoadmapItem[] = [];
  const phase90Items: RoadmapItem[] = [];
  const phase180Items: RoadmapItem[] = [];

  let cap30 = config.resourceCapacityDaysPerMonth * 1;
  let cap90 = config.resourceCapacityDaysPerMonth * 2;
  let cap180 = config.resourceCapacityDaysPerMonth * 3;

  // Sort migrate-now by composite score desc, then topo order
  const sorted = [...migrateNow].sort((a, b) => {
    const topoA = topoOrder.indexOf(a.assetId);
    const topoB = topoOrder.indexOf(b.assetId);
    return b.compositeScore - a.compositeScore + (topoA - topoB) * 0.01;
  });

  for (const score of sorted) {
    const asset = assetMap.get(score.assetId);
    if (!asset) continue;

    const effort = estimateEffort(asset);
    const item: RoadmapItem = {
      assetId: asset.id,
      action: "migrate_to_pqc",
      targetPrimitive: getPqcTarget(asset),
      prerequisiteAssetIds: asset.dependsOn.filter((d) =>
        migrateNow.some((s) => s.assetId === d)
      ),
      estimatedEffortDays: effort,
      risk: effort > 10 ? "High migration complexity" : "Standard migration",
      notes: `Migrate from ${asset.cryptoPrimitives[0]} to ${getPqcTarget(asset)}`,
    };

    const prereqsMet = item.prerequisiteAssetIds.every((pid) =>
      phase30Items.some((p) => p.assetId === pid)
    );

    if (prereqsMet && cap30 >= effort) {
      phase30Items.push(item);
      cap30 -= effort;
    } else if (cap90 >= effort) {
      phase90Items.push(item);
      cap90 -= effort;
    } else {
      phase180Items.push(item);
    }
  }

  // Hybridize items
  for (const score of hybridize.sort(
    (a, b) => b.compositeScore - a.compositeScore
  )) {
    const asset = assetMap.get(score.assetId);
    if (!asset) continue;

    const effort = Math.ceil(estimateEffort(asset) * 0.6);
    const item: RoadmapItem = {
      assetId: asset.id,
      action: "deploy_hybrid",
      targetPrimitive: getPqcTarget(asset),
      prerequisiteAssetIds: [],
      estimatedEffortDays: effort,
      risk: "Hybrid mode may introduce compatibility issues",
      notes: `Deploy hybrid ${asset.cryptoPrimitives[0]} + PQC`,
    };

    if (cap90 >= effort) {
      phase90Items.push(item);
      cap90 -= effort;
    } else {
      phase180Items.push(item);
    }
  }

  // Blocked items get vendor engagement
  for (const score of blocked) {
    const asset = assetMap.get(score.assetId);
    if (!asset) continue;

    phase30Items.push({
      assetId: asset.id,
      action: "vendor_engagement",
      targetPrimitive: PqcReplacement.PENDING_STANDARD,
      prerequisiteAssetIds: [],
      estimatedEffortDays: 2,
      risk: "Vendor may not deliver on timeline",
      notes: "Initiate vendor PQC readiness assessment and timeline negotiation",
    });
  }

  const startDate = config.startDate;

  const phases: RoadmapPhase[] = [
    {
      phase: "30-day",
      startDate,
      endDate: addDays(startDate, 30),
      assets: phase30Items,
      blockers: blocked.map((s) => s.assetId),
      estimatedDisruptionHours: phase30Items.length * 4,
      rolloutRisk:
        phase30Items.filter((i) => i.action === "migrate_to_pqc").length > 5
          ? "high"
          : "medium",
    },
    {
      phase: "90-day",
      startDate: addDays(startDate, 31),
      endDate: addDays(startDate, 90),
      assets: phase90Items,
      blockers: [],
      estimatedDisruptionHours: phase90Items.length * 6,
      rolloutRisk: phase90Items.length > 20 ? "high" : "medium",
    },
    {
      phase: "180-day",
      startDate: addDays(startDate, 91),
      endDate: addDays(startDate, 180),
      assets: phase180Items,
      blockers: [],
      estimatedDisruptionHours: phase180Items.length * 8,
      rolloutRisk: "low",
    },
  ];

  const totalEffort = [...phase30Items, ...phase90Items, ...phase180Items].reduce(
    (sum, i) => sum + i.estimatedEffortDays,
    0
  );

  return {
    generatedAt: new Date().toISOString(),
    phases,
    summary: {
      totalAssets: assets.length,
      migrateNow: migrateNow.length,
      hybridize: hybridize.length,
      monitor: scores.filter(
        (s) => s.category === MigrationCategory.MONITOR
      ).length,
      blocked: blocked.length,
      estimatedTotalEffortDays: totalEffort,
    },
  };
}
