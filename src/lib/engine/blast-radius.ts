import type { Dependency } from "@/lib/models/dependency";

export function computeBlastRadius(
  assetId: string,
  totalAssets: number,
  dependencies: Dependency[]
): number {
  const visited = new Set<string>([assetId]);
  const queue = [assetId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const dependents = dependencies
      .filter((d) => d.targetId === current)
      .map((d) => d.sourceId);

    for (const dep of dependents) {
      if (!visited.has(dep)) {
        visited.add(dep);
        queue.push(dep);
      }
    }
  }

  return Math.round(((visited.size - 1) / totalAssets) * 100);
}

export function getAffectedAssets(
  assetId: string,
  dependencies: Dependency[]
): string[] {
  const visited = new Set<string>([assetId]);
  const queue = [assetId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const dependents = dependencies
      .filter((d) => d.targetId === current)
      .map((d) => d.sourceId);

    for (const dep of dependents) {
      if (!visited.has(dep)) {
        visited.add(dep);
        queue.push(dep);
      }
    }
  }

  visited.delete(assetId);
  return [...visited];
}
