import type { CryptoAsset } from "@/lib/models/asset";
import type { Dependency } from "@/lib/models/dependency";
import type { ThreatScenario, SimulationResult } from "@/lib/models/threat";
import { DataSensitivity } from "@/lib/models/enums";

export function simulateThreat(
  scenario: ThreatScenario,
  assets: CryptoAsset[],
  deps: Dependency[]
): SimulationResult {
  // Step 1: Find directly affected assets
  const directlyAffected = assets.filter(
    (a) =>
      scenario.targetAssetCategories.includes(a.category) &&
      a.cryptoPrimitives.some((p) => scenario.targetPrimitives.includes(p))
  );

  // Step 2: Cascade through hard dependencies (BFS)
  const allAffected = new Set<string>(directlyAffected.map((a) => a.id));
  const queue = [...directlyAffected.map((a) => a.id)];
  const cascadeDepth: Record<string, number> = {};
  directlyAffected.forEach((a) => (cascadeDepth[a.id] = 0));

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const dependents = deps
      .filter((d) => d.targetId === currentId && d.strength === "hard")
      .map((d) => d.sourceId);

    for (const depId of dependents) {
      if (!allAffected.has(depId)) {
        allAffected.add(depId);
        cascadeDepth[depId] = (cascadeDepth[currentId] ?? 0) + 1;
        queue.push(depId);
      }
    }
  }

  // Step 3: Compute impact metrics
  const affectedAssets = assets.filter((a) => allAffected.has(a.id));
  const blastRadiusPercent = Math.round(
    (allAffected.size / assets.length) * 100
  );

  const financialImpact = affectedAssets.reduce((sum, a) => {
    const baseCost = a.businessCriticality * 500_000;
    const depth = cascadeDepth[a.id] ?? 0;
    const cascadeMultiplier = 1 / (1 + depth * 0.3);
    return sum + baseCost * cascadeMultiplier;
  }, 0);

  const customerRecords = affectedAssets
    .filter((a) => a.dataSensitivity === DataSensitivity.RESTRICTED)
    .reduce(
      (sum, a) =>
        sum + (a.transactionsPerDay ?? 0) * a.dataLongevityYears * 365,
      0
    );

  const cascadeDepthMax = Math.max(...Object.values(cascadeDepth), 0);

  return {
    scenarioId: scenario.id,
    directlyAffectedCount: directlyAffected.length,
    totalAffectedCount: allAffected.size,
    blastRadiusPercent,
    estimatedFinancialImpactUsd: Math.round(financialImpact),
    customerRecordsExposed: customerRecords,
    cascadeDepthMax,
    affectedAssetIds: [...allAffected],
    cascadeDepthMap: cascadeDepth,
    recoveryTimeDays: Math.ceil(allAffected.size * 2.5),
  };
}
