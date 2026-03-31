import type { CryptoAsset } from "@/lib/models/asset";
import { QuantumVulnerability } from "@/lib/models/enums";

export interface CostOfDelayPoint {
  month: number;
  label: string;
  cumulativeRiskUsd: number;
  monthlyRiskUsd: number;
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

export function computeCostOfDelay(
  assets: CryptoAsset[],
  months: number = 36
): CostOfDelayPoint[] {
  const vulnerableAssets = assets.filter(
    (a) => a.quantumVulnerability === QuantumVulnerability.CRITICAL
  );

  const points: CostOfDelayPoint[] = [];
  let cumulative = 0;

  for (let m = 0; m <= months; m++) {
    let monthlyRisk = 0;

    for (const asset of vulnerableAssets) {
      const yearsUntilThreat = asset.dataLongevityYears;
      const steepness = 8;
      const threatProb = sigmoid(
        (m - yearsUntilThreat * 6) / steepness
      );

      const baseCost = asset.businessCriticality * 200_000;
      monthlyRisk += baseCost * threatProb;
    }

    cumulative += monthlyRisk;

    const year = Math.floor(m / 12);
    const monthInYear = (m % 12) + 1;

    points.push({
      month: m,
      label: m === 0 ? "Now" : `Y${year + 1}M${monthInYear}`,
      cumulativeRiskUsd: Math.round(cumulative),
      monthlyRiskUsd: Math.round(monthlyRisk),
    });
  }

  return points;
}
