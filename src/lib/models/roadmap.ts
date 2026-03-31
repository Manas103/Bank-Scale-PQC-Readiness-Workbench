import { PqcReplacement } from "./enums";

export interface RoadmapPhase {
  phase: "30-day" | "90-day" | "180-day";
  startDate: string;
  endDate: string;
  assets: RoadmapItem[];
  blockers: string[];
  estimatedDisruptionHours: number;
  rolloutRisk: "low" | "medium" | "high";
}

export interface RoadmapItem {
  assetId: string;
  action:
    | "migrate_to_pqc"
    | "deploy_hybrid"
    | "upgrade_library"
    | "replace_cert"
    | "vendor_engagement"
    | "audit_only";
  targetPrimitive: PqcReplacement;
  prerequisiteAssetIds: string[];
  estimatedEffortDays: number;
  risk: string;
  notes: string;
}

export interface Roadmap {
  generatedAt: string;
  phases: RoadmapPhase[];
  summary: {
    totalAssets: number;
    migrateNow: number;
    hybridize: number;
    monitor: number;
    blocked: number;
    estimatedTotalEffortDays: number;
  };
}

export interface RoadmapConfig {
  startDate: string;
  resourceCapacityDaysPerMonth: number;
  riskTolerance: "low" | "medium" | "high";
}
