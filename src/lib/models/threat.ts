import { AssetCategory, CryptoPrimitive } from "./enums";

export interface ThreatScenario {
  id: string;
  name: string;
  shortName: string;
  description: string;
  attackVector: string;
  targetAssetCategories: AssetCategory[];
  targetPrimitives: CryptoPrimitive[];
  quantumCapabilityRequired: "early" | "moderate" | "advanced";
  estimatedTimelineYear: number;
  impactType: "confidentiality" | "integrity" | "authentication" | "availability";
}

export interface SimulationResult {
  scenarioId: string;
  directlyAffectedCount: number;
  totalAffectedCount: number;
  blastRadiusPercent: number;
  estimatedFinancialImpactUsd: number;
  customerRecordsExposed: number;
  cascadeDepthMax: number;
  affectedAssetIds: string[];
  cascadeDepthMap: Record<string, number>;
  recoveryTimeDays: number;
}
