"use client";

import { useEffect } from "react";
import { loadSeedData } from "@/lib/seed/loader";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { scoreAllAssets } from "@/lib/engine/scoring";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const loaded = useInventoryStore((s) => s.loaded);
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const setScores = useRoadmapStore((s) => s.setScores);

  useEffect(() => {
    loadSeedData();
  }, []);

  // Compute scores once data is loaded
  useEffect(() => {
    if (loaded && assets.length > 0 && deps.length > 0) {
      const scores = scoreAllAssets(assets, deps);
      setScores(scores);
    }
  }, [loaded, assets, deps, setScores]);

  if (!loaded) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent mx-auto" />
          <p className="text-sm text-muted-foreground">
            Loading cryptographic asset inventory...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
