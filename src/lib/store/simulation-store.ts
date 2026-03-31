import { create } from "zustand";
import type { ThreatScenario, SimulationResult } from "@/lib/models/threat";

interface SimulationState {
  scenarios: ThreatScenario[];
  results: SimulationResult[];
  activeScenarioId: string | null;
  isSimulating: boolean;

  setScenarios: (scenarios: ThreatScenario[]) => void;
  addResult: (result: SimulationResult) => void;
  setResults: (results: SimulationResult[]) => void;
  setActiveScenario: (id: string | null) => void;
  setSimulating: (val: boolean) => void;
  getResultForScenario: (id: string) => SimulationResult | undefined;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  scenarios: [],
  results: [],
  activeScenarioId: null,
  isSimulating: false,

  setScenarios: (scenarios) => set({ scenarios }),
  addResult: (result) =>
    set((s) => ({
      results: [
        ...s.results.filter((r) => r.scenarioId !== result.scenarioId),
        result,
      ],
    })),
  setResults: (results) => set({ results }),
  setActiveScenario: (id) => set({ activeScenarioId: id }),
  setSimulating: (val) => set({ isSimulating: val }),
  getResultForScenario: (id) => get().results.find((r) => r.scenarioId === id),
}));
