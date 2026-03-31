import {
  AssetCategory,
  CryptoPrimitive,
  DataSensitivity,
  MigrationCategory,
  PqcReplacement,
  QuantumVulnerability,
} from "./enums";

export interface CryptoAsset {
  id: string;
  name: string;
  description: string;
  category: AssetCategory;
  owner: string;

  // Crypto properties
  cryptoPrimitives: CryptoPrimitive[];
  protocol: string;
  library: string;
  libraryVersion: string;
  keySize: number;
  certExpiry?: string;

  // Risk dimensions (1-10)
  dataSensitivity: DataSensitivity;
  dataLongevityYears: number;
  externalDependencyRisk: number;
  migrationDifficulty: number;
  businessCriticality: number;
  customerImpact: number;
  regulatoryImpact: number;
  reputationalImpact: number;

  // Dependencies
  vendorId?: string;
  dependsOn: string[];

  // PQC
  quantumVulnerability: QuantumVulnerability;
  pqcReplacement: PqcReplacement;
  migrationCategory?: MigrationCategory;
  compositeScore?: number;

  // Metadata
  environment: "production" | "staging" | "dr";
  geography: string;
  transactionsPerDay?: number;
  tags: string[];
}

export interface Vendor {
  id: string;
  name: string;
  pqcReadiness: "committed" | "roadmap_published" | "no_plan" | "unknown";
  expectedPqcTimeline?: string;
  contractRenewal?: string;
  lockInLevel: number; // 1-10
  products: string[];
}
