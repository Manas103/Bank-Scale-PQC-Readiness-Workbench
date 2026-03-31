import type { CryptoAsset } from "@/lib/models/asset";
import type { Dependency } from "@/lib/models/dependency";
import {
  CryptoPrimitive,
  DataSensitivity,
  MigrationCategory,
  QuantumVulnerability,
} from "@/lib/models/enums";
import type { MigrationScore } from "@/lib/models/score";
import { SCORING_WEIGHTS } from "@/lib/models/score";
import { computeBlastRadius } from "./blast-radius";

const QUANTUM_VULNERABLE_PRIMITIVES: CryptoPrimitive[] = [
  CryptoPrimitive.RSA_2048,
  CryptoPrimitive.RSA_4096,
  CryptoPrimitive.ECDSA_P256,
  CryptoPrimitive.ECDSA_P384,
  CryptoPrimitive.ECDH_P256,
  CryptoPrimitive.ECDH_P384,
  CryptoPrimitive.DH_2048,
  CryptoPrimitive.ED25519,
  CryptoPrimitive.X25519,
];

const WEAKENED_PRIMITIVES: CryptoPrimitive[] = [
  CryptoPrimitive.AES_128_GCM,
  CryptoPrimitive.THREE_DES,
];

function computeQuantumExposure(asset: CryptoAsset): number {
  const hasCritical = asset.cryptoPrimitives.some((p) =>
    QUANTUM_VULNERABLE_PRIMITIVES.includes(p as CryptoPrimitive)
  );
  if (hasCritical) return 100;

  const hasWeakened = asset.cryptoPrimitives.some((p) =>
    WEAKENED_PRIMITIVES.includes(p as CryptoPrimitive)
  );
  if (hasWeakened) return 30;

  return 5;
}

const SENSITIVITY_WEIGHT: Record<DataSensitivity, number> = {
  [DataSensitivity.PUBLIC]: 0.2,
  [DataSensitivity.INTERNAL]: 0.4,
  [DataSensitivity.CONFIDENTIAL]: 0.6,
  [DataSensitivity.RESTRICTED]: 0.85,
  [DataSensitivity.TOP_SECRET]: 1.0,
};

function computeDataLongevityRisk(asset: CryptoAsset): number {
  const years = asset.dataLongevityYears;
  let base: number;
  if (years > 15) base = 100;
  else if (years > 10) base = 75;
  else if (years > 5) base = 50;
  else base = 25;

  const sensWeight =
    SENSITIVITY_WEIGHT[asset.dataSensitivity as DataSensitivity] ?? 0.5;
  return Math.round(base * sensWeight);
}

function hasHardBlocker(
  asset: CryptoAsset,
  allAssets: CryptoAsset[],
  deps: Dependency[]
): boolean {
  const hardDeps = deps.filter(
    (d) => d.sourceId === asset.id && d.strength === "hard"
  );

  for (const dep of hardDeps) {
    const target = allAssets.find((a) => a.id === dep.targetId);
    if (target && dep.type === "vendor") {
      return true;
    }
  }
  return false;
}

export function computeMigrationScore(
  asset: CryptoAsset,
  allAssets: CryptoAsset[],
  deps: Dependency[]
): MigrationScore {
  const quantumExposure = computeQuantumExposure(asset);
  const dataLongevityRisk = computeDataLongevityRisk(asset);
  const blastRadius = computeBlastRadius(
    asset.id,
    allAssets.length,
    deps
  );
  const operationalCriticality = asset.businessCriticality * 10;
  const regulatorySensitivity = asset.regulatoryImpact * 10;
  const customerTrustImpact = asset.customerImpact * 10;
  const migrationComplexity = asset.migrationDifficulty * 10;
  const vendorLockIn = asset.externalDependencyRisk * 10;

  const compositeScore = Math.max(
    0,
    Math.min(
      100,
      SCORING_WEIGHTS.quantumExposure * quantumExposure +
        SCORING_WEIGHTS.dataLongevityRisk * dataLongevityRisk +
        SCORING_WEIGHTS.blastRadius * blastRadius +
        SCORING_WEIGHTS.operationalCriticality * operationalCriticality +
        SCORING_WEIGHTS.regulatorySensitivity * regulatorySensitivity +
        SCORING_WEIGHTS.customerTrustImpact * customerTrustImpact +
        SCORING_WEIGHTS.migrationComplexity * migrationComplexity +
        SCORING_WEIGHTS.vendorLockIn * vendorLockIn
    )
  );

  let category: MigrationCategory;
  if (hasHardBlocker(asset, allAssets, deps)) {
    category = MigrationCategory.BLOCKED;
  } else if (compositeScore >= 70) {
    category = MigrationCategory.MIGRATE_NOW;
  } else if (compositeScore >= 40 || migrationComplexity > 70) {
    category = MigrationCategory.HYBRIDIZE_FIRST;
  } else {
    category = MigrationCategory.MONITOR;
  }

  return {
    assetId: asset.id,
    quantumExposure,
    dataLongevityRisk,
    blastRadius,
    operationalCriticality,
    regulatorySensitivity,
    customerTrustImpact,
    migrationComplexity,
    vendorLockIn,
    compositeScore: Math.round(compositeScore * 10) / 10,
    category,
  };
}

export function scoreAllAssets(
  assets: CryptoAsset[],
  deps: Dependency[]
): MigrationScore[] {
  return assets.map((asset) => computeMigrationScore(asset, assets, deps));
}
