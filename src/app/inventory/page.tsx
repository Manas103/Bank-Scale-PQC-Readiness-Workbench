"use client";

import { useState } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { AssetInventoryTable } from "@/components/tables/AssetInventoryTable";
import { DependencyGraph } from "@/components/graphs/DependencyGraph";
import { Table, GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function InventoryPage() {
  const [view, setView] = useState<"table" | "graph">("table");
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const scores = useRoadmapStore((s) => s.scores);
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">
            Cryptographic Asset Inventory
          </h2>
          <p className="text-sm text-muted-foreground">
            {assets.length} assets across {new Set(assets.map((a) => a.category)).size} categories
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
          <button
            onClick={() => setView("table")}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              view === "table"
                ? "bg-accent text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Table className="h-3.5 w-3.5" />
            Table
          </button>
          <button
            onClick={() => setView("graph")}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              view === "graph"
                ? "bg-accent text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Graph
          </button>
        </div>
      </div>

      {view === "table" ? (
        <AssetInventoryTable assets={assets} />
      ) : (
        <DependencyGraph
          assets={assets}
          dependencies={deps}
          scores={scores}
          onNodeClick={(id) => router.push(`/inventory/${id}`)}
          height="700px"
        />
      )}
    </div>
  );
}
