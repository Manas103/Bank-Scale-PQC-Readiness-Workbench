import { create } from "zustand";
import type { CryptoAsset, Vendor } from "@/lib/models/asset";
import type { Dependency } from "@/lib/models/dependency";

interface InventoryState {
  assets: CryptoAsset[];
  dependencies: Dependency[];
  vendors: Vendor[];
  loaded: boolean;

  setAssets: (assets: CryptoAsset[]) => void;
  setDependencies: (deps: Dependency[]) => void;
  setVendors: (vendors: Vendor[]) => void;
  setLoaded: (loaded: boolean) => void;

  getAssetById: (id: string) => CryptoAsset | undefined;
  getVendorById: (id: string) => Vendor | undefined;
  getDependentsOf: (assetId: string) => Dependency[];
  getDependenciesOf: (assetId: string) => Dependency[];
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  assets: [],
  dependencies: [],
  vendors: [],
  loaded: false,

  setAssets: (assets) => set({ assets }),
  setDependencies: (deps) => set({ dependencies: deps }),
  setVendors: (vendors) => set({ vendors }),
  setLoaded: (loaded) => set({ loaded }),

  getAssetById: (id) => get().assets.find((a) => a.id === id),
  getVendorById: (id) => get().vendors.find((v) => v.id === id),
  getDependentsOf: (assetId) =>
    get().dependencies.filter((d) => d.targetId === assetId),
  getDependenciesOf: (assetId) =>
    get().dependencies.filter((d) => d.sourceId === assetId),
}));
