export interface Dependency {
  id: string;
  sourceId: string;
  targetId: string;
  type: "crypto" | "network" | "auth" | "data" | "vendor";
  strength: "hard" | "soft";
  description: string;
}
