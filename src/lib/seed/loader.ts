import { useInventoryStore } from "@/lib/store/inventory-store";
import { useSimulationStore } from "@/lib/store/simulation-store";

export async function loadSeedData() {
  const store = useInventoryStore.getState();
  const simStore = useSimulationStore.getState();

  if (store.loaded) return;

  try {
    const [assetsRes, depsRes, vendorsRes, threatsRes] = await Promise.all([
      fetch("/data/seed-assets.json"),
      fetch("/data/seed-dependencies.json"),
      fetch("/data/seed-vendors.json"),
      fetch("/data/seed-threats.json"),
    ]);

    const [assets, deps, vendors, threats] = await Promise.all([
      assetsRes.json(),
      depsRes.json(),
      vendorsRes.json(),
      threatsRes.json(),
    ]);

    store.setAssets(assets);
    store.setDependencies(deps);
    store.setVendors(vendors);
    store.setLoaded(true);

    simStore.setScenarios(threats);
  } catch (err) {
    console.error("Failed to load seed data:", err);
  }
}
