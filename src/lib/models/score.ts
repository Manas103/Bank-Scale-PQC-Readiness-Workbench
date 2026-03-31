import { MigrationCategory } from "./enums";

export interface MigrationScore {
  assetId: string;
  quantumExposure: number;
  dataLongevityRisk: number;
  blastRadius: number;
  operationalCriticality: number;
  regulatorySensitivity: number;
  customerTrustImpact: number;
  migrationComplexity: number;
  vendorLockIn: number;
  compositeScore: number;
  category: MigrationCategory;
}

export const SCORING_WEIGHTS = {
  quantumExposure: 0.20,
  dataLongevityRisk: 0.15,
  blastRadius: 0.15,
  operationalCriticality: 0.15,
  regulatorySensitivity: 0.10,
  customerTrustImpact: 0.10,
  migrationComplexity: -0.08,
  vendorLockIn: -0.07,
} as const;
