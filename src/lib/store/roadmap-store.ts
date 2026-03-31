import { create } from "zustand";
import type { Roadmap, RoadmapConfig } from "@/lib/models/roadmap";
import type { MigrationScore } from "@/lib/models/score";

interface RoadmapState {
  scores: MigrationScore[];
  roadmap: Roadmap | null;
  config: RoadmapConfig;

  setScores: (scores: MigrationScore[]) => void;
  setRoadmap: (roadmap: Roadmap) => void;
  setConfig: (config: Partial<RoadmapConfig>) => void;
  getScoreForAsset: (id: string) => MigrationScore | undefined;
}

export const useRoadmapStore = create<RoadmapState>((set, get) => ({
  scores: [],
  roadmap: null,
  config: {
    startDate: new Date().toISOString().split("T")[0],
    resourceCapacityDaysPerMonth: 60,
    riskTolerance: "medium",
  },

  setScores: (scores) => set({ scores }),
  setRoadmap: (roadmap) => set({ roadmap }),
  setConfig: (partial) =>
    set((s) => ({ config: { ...s.config, ...partial } })),
  getScoreForAsset: (id) => get().scores.find((s) => s.assetId === id),
}));
