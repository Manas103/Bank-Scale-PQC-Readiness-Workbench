import { CryptoPrimitive, PqcReplacement, QuantumVulnerability } from "@/lib/models";

export interface PrimitiveInfo {
  primitive: CryptoPrimitive;
  vulnerability: QuantumVulnerability;
  replacement: PqcReplacement;
  description: string;
  quantumAttack: string;
  effectiveSecurityBits: number;
  postQuantumSecurityBits: number;
}

export const PRIMITIVE_DATABASE: Record<CryptoPrimitive, PrimitiveInfo> = {
  [CryptoPrimitive.RSA_2048]: {
    primitive: CryptoPrimitive.RSA_2048,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_DSA_65,
    description: "RSA 2048-bit key pairs for signatures and encryption",
    quantumAttack: "Shor's algorithm breaks in polynomial time",
    effectiveSecurityBits: 112,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.RSA_4096]: {
    primitive: CryptoPrimitive.RSA_4096,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_DSA_87,
    description: "RSA 4096-bit key pairs for high-security signatures",
    quantumAttack: "Shor's algorithm breaks in polynomial time",
    effectiveSecurityBits: 140,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.ECDSA_P256]: {
    primitive: CryptoPrimitive.ECDSA_P256,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_DSA_65,
    description: "Elliptic Curve Digital Signature Algorithm on P-256",
    quantumAttack: "Shor's algorithm solves ECDLP",
    effectiveSecurityBits: 128,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.ECDSA_P384]: {
    primitive: CryptoPrimitive.ECDSA_P384,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_DSA_87,
    description: "Elliptic Curve Digital Signature Algorithm on P-384",
    quantumAttack: "Shor's algorithm solves ECDLP",
    effectiveSecurityBits: 192,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.ECDH_P256]: {
    primitive: CryptoPrimitive.ECDH_P256,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_KEM_768,
    description: "Elliptic Curve Diffie-Hellman key exchange on P-256",
    quantumAttack: "Shor's algorithm breaks key exchange",
    effectiveSecurityBits: 128,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.ECDH_P384]: {
    primitive: CryptoPrimitive.ECDH_P384,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_KEM_1024,
    description: "Elliptic Curve Diffie-Hellman key exchange on P-384",
    quantumAttack: "Shor's algorithm breaks key exchange",
    effectiveSecurityBits: 192,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.DH_2048]: {
    primitive: CryptoPrimitive.DH_2048,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_KEM_768,
    description: "Classical Diffie-Hellman 2048-bit key exchange",
    quantumAttack: "Shor's algorithm factors the modulus",
    effectiveSecurityBits: 112,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.AES_128_GCM]: {
    primitive: CryptoPrimitive.AES_128_GCM,
    vulnerability: QuantumVulnerability.WEAKENED,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "AES-128 in Galois/Counter Mode",
    quantumAttack: "Grover's algorithm reduces to 64-bit security",
    effectiveSecurityBits: 128,
    postQuantumSecurityBits: 64,
  },
  [CryptoPrimitive.AES_256_GCM]: {
    primitive: CryptoPrimitive.AES_256_GCM,
    vulnerability: QuantumVulnerability.SAFE,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "AES-256 in Galois/Counter Mode",
    quantumAttack: "Grover's reduces to 128-bit (still secure)",
    effectiveSecurityBits: 256,
    postQuantumSecurityBits: 128,
  },
  [CryptoPrimitive.SHA_256]: {
    primitive: CryptoPrimitive.SHA_256,
    vulnerability: QuantumVulnerability.SAFE,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "SHA-256 hash function",
    quantumAttack: "Grover's reduces collision to 85-bit (acceptable)",
    effectiveSecurityBits: 256,
    postQuantumSecurityBits: 128,
  },
  [CryptoPrimitive.SHA_384]: {
    primitive: CryptoPrimitive.SHA_384,
    vulnerability: QuantumVulnerability.SAFE,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "SHA-384 hash function",
    quantumAttack: "Quantum-resistant at current security levels",
    effectiveSecurityBits: 384,
    postQuantumSecurityBits: 192,
  },
  [CryptoPrimitive.HMAC_SHA256]: {
    primitive: CryptoPrimitive.HMAC_SHA256,
    vulnerability: QuantumVulnerability.SAFE,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "HMAC using SHA-256",
    quantumAttack: "Symmetric — not significantly impacted",
    effectiveSecurityBits: 256,
    postQuantumSecurityBits: 128,
  },
  [CryptoPrimitive.ED25519]: {
    primitive: CryptoPrimitive.ED25519,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_DSA_65,
    description: "Edwards-curve Digital Signature Algorithm",
    quantumAttack: "Shor's algorithm solves ECDLP on Curve25519",
    effectiveSecurityBits: 128,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.X25519]: {
    primitive: CryptoPrimitive.X25519,
    vulnerability: QuantumVulnerability.CRITICAL,
    replacement: PqcReplacement.ML_KEM_768,
    description: "X25519 Diffie-Hellman key exchange",
    quantumAttack: "Shor's algorithm solves ECDLP on Curve25519",
    effectiveSecurityBits: 128,
    postQuantumSecurityBits: 0,
  },
  [CryptoPrimitive.THREE_DES]: {
    primitive: CryptoPrimitive.THREE_DES,
    vulnerability: QuantumVulnerability.WEAKENED,
    replacement: PqcReplacement.NOT_VULNERABLE,
    description: "Triple DES (legacy, being phased out)",
    quantumAttack: "Grover's reduces to 56-bit — already weak classically",
    effectiveSecurityBits: 112,
    postQuantumSecurityBits: 56,
  },
};

export function getVulnerablePrimitives(): CryptoPrimitive[] {
  return Object.values(PRIMITIVE_DATABASE)
    .filter((p) => p.vulnerability === QuantumVulnerability.CRITICAL)
    .map((p) => p.primitive);
}

export function isQuantumVulnerable(primitive: CryptoPrimitive): boolean {
  return PRIMITIVE_DATABASE[primitive].vulnerability === QuantumVulnerability.CRITICAL;
}
