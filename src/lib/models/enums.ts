export enum AssetCategory {
  PAYMENT_GATEWAY = "payment_gateway",
  ATM_NETWORK = "atm_network",
  MOBILE_BANKING_API = "mobile_banking_api",
  INTERNAL_TLS = "internal_tls",
  HSM = "hsm",
  AUTH_FLOW = "auth_flow",
  CARD_ROUTING = "card_routing",
  VENDOR_SAAS = "vendor_saas",
  INTERBANK_MESSAGING = "interbank_messaging",
  CORE_BANKING = "core_banking",
  CERTIFICATE_PKI = "certificate_pki",
  KEY_MANAGEMENT = "key_management",
  DATABASE_ENCRYPTION = "database_encryption",
  EMAIL_SIGNING = "email_signing",
  CODE_SIGNING = "code_signing",
}

export enum CryptoPrimitive {
  RSA_2048 = "RSA-2048",
  RSA_4096 = "RSA-4096",
  ECDSA_P256 = "ECDSA-P256",
  ECDSA_P384 = "ECDSA-P384",
  ECDH_P256 = "ECDH-P256",
  ECDH_P384 = "ECDH-P384",
  DH_2048 = "DH-2048",
  AES_128_GCM = "AES-128-GCM",
  AES_256_GCM = "AES-256-GCM",
  SHA_256 = "SHA-256",
  SHA_384 = "SHA-384",
  HMAC_SHA256 = "HMAC-SHA256",
  ED25519 = "Ed25519",
  X25519 = "X25519",
  THREE_DES = "3DES",
}

export enum PqcReplacement {
  ML_KEM_768 = "ML-KEM-768",
  ML_KEM_1024 = "ML-KEM-1024",
  ML_DSA_65 = "ML-DSA-65",
  ML_DSA_87 = "ML-DSA-87",
  SLH_DSA_SHA2_128S = "SLH-DSA-SHA2-128s",
  HYBRID_ECDH_MLKEM = "ECDH+ML-KEM (hybrid)",
  HYBRID_ECDSA_MLDSA = "ECDSA+ML-DSA (hybrid)",
  NOT_VULNERABLE = "N/A (symmetric - not quantum vulnerable)",
  PENDING_STANDARD = "Awaiting additional NIST standard",
}

export enum QuantumVulnerability {
  CRITICAL = "critical",
  WEAKENED = "weakened",
  SAFE = "safe",
}

export enum MigrationCategory {
  MIGRATE_NOW = "migrate_now",
  HYBRIDIZE_FIRST = "hybridize_first",
  MONITOR = "monitor_low_urgency",
  BLOCKED = "blocked_by_dependency",
}

export enum DataSensitivity {
  PUBLIC = "public",
  INTERNAL = "internal",
  CONFIDENTIAL = "confidential",
  RESTRICTED = "restricted",
  TOP_SECRET = "top_secret",
}

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  [AssetCategory.PAYMENT_GATEWAY]: "Payment Gateway",
  [AssetCategory.ATM_NETWORK]: "ATM Network",
  [AssetCategory.MOBILE_BANKING_API]: "Mobile Banking API",
  [AssetCategory.INTERNAL_TLS]: "Internal TLS",
  [AssetCategory.HSM]: "HSM",
  [AssetCategory.AUTH_FLOW]: "Authentication Flow",
  [AssetCategory.CARD_ROUTING]: "Card Routing",
  [AssetCategory.VENDOR_SAAS]: "Vendor/SaaS",
  [AssetCategory.INTERBANK_MESSAGING]: "Interbank Messaging",
  [AssetCategory.CORE_BANKING]: "Core Banking",
  [AssetCategory.CERTIFICATE_PKI]: "Certificate/PKI",
  [AssetCategory.KEY_MANAGEMENT]: "Key Management",
  [AssetCategory.DATABASE_ENCRYPTION]: "Database Encryption",
  [AssetCategory.EMAIL_SIGNING]: "Email/Doc Signing",
  [AssetCategory.CODE_SIGNING]: "Code Signing",
};

export const MIGRATION_LABELS: Record<MigrationCategory, string> = {
  [MigrationCategory.MIGRATE_NOW]: "Migrate Now",
  [MigrationCategory.HYBRIDIZE_FIRST]: "Hybridize First",
  [MigrationCategory.MONITOR]: "Monitor / Low Urgency",
  [MigrationCategory.BLOCKED]: "Blocked by Dependency",
};

export const MIGRATION_COLORS: Record<MigrationCategory, string> = {
  [MigrationCategory.MIGRATE_NOW]: "text-critical",
  [MigrationCategory.HYBRIDIZE_FIRST]: "text-vulnerable",
  [MigrationCategory.MONITOR]: "text-safe",
  [MigrationCategory.BLOCKED]: "text-blocked",
};

export const VULNERABILITY_COLORS: Record<QuantumVulnerability, string> = {
  [QuantumVulnerability.CRITICAL]: "text-critical",
  [QuantumVulnerability.WEAKENED]: "text-vulnerable",
  [QuantumVulnerability.SAFE]: "text-safe",
};
