"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { CryptoAsset } from "@/lib/models/asset";
import type { Dependency } from "@/lib/models/dependency";
import type { MigrationScore } from "@/lib/models/score";
import { AssetNode } from "./AssetNode";
import { MigrationCategory } from "@/lib/models/enums";

const nodeTypes: NodeTypes = {
  asset: AssetNode,
};

interface DependencyGraphProps {
  assets: CryptoAsset[];
  dependencies: Dependency[];
  scores: MigrationScore[];
  highlightedAssetIds?: Set<string>;
  onNodeClick?: (assetId: string) => void;
  height?: string;
}

// Simple grid layout by category
function layoutNodes(
  assets: CryptoAsset[],
  scores: MigrationScore[]
): Node[] {
  const scoreMap = new Map(scores.map((s) => [s.assetId, s]));
  const categories = [...new Set(assets.map((a) => a.category))];
  const catIndex: Record<string, number> = {};
  categories.forEach((c, i) => (catIndex[c] = i));

  const colCounts: Record<string, number> = {};

  return assets.map((asset) => {
    const catI = catIndex[asset.category] ?? 0;
    const col = colCounts[asset.category] ?? 0;
    colCounts[asset.category] = col + 1;

    const score = scoreMap.get(asset.id);

    return {
      id: asset.id,
      type: "asset",
      position: {
        x: catI * 220 + (col % 3) * 180,
        y: Math.floor(col / 3) * 100 + catI * 30,
      },
      data: {
        asset,
        score,
      },
    };
  });
}

function layoutEdges(
  dependencies: Dependency[],
  assetIds: Set<string>
): Edge[] {
  return dependencies
    .filter((d) => assetIds.has(d.sourceId) && assetIds.has(d.targetId))
    .map((dep) => ({
      id: dep.id,
      source: dep.sourceId,
      target: dep.targetId,
      type: "default",
      animated: dep.strength === "hard",
      style: {
        stroke: dep.strength === "hard" ? "#f43f5e" : "#475569",
        strokeWidth: dep.strength === "hard" ? 1.5 : 1,
        opacity: 0.6,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: dep.strength === "hard" ? "#f43f5e" : "#475569",
        width: 15,
        height: 15,
      },
    }));
}

export function DependencyGraph({
  assets,
  dependencies,
  scores,
  highlightedAssetIds,
  onNodeClick,
  height = "600px",
}: DependencyGraphProps) {
  const assetIds = useMemo(() => new Set(assets.map((a) => a.id)), [assets]);

  const initialNodes = useMemo(
    () =>
      layoutNodes(assets, scores).map((n) => ({
        ...n,
        data: {
          ...n.data,
          highlighted: highlightedAssetIds?.has(n.id) ?? false,
        },
      })),
    [assets, scores, highlightedAssetIds]
  );

  const initialEdges = useMemo(
    () => layoutEdges(dependencies, assetIds),
    [dependencies, assetIds]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick?.(node.id);
    },
    [onNodeClick]
  );

  return (
    <div style={{ height }} className="rounded-lg border border-border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.3 }}
      >
        <Background color="#1e293b" gap={20} />
        <Controls className="!bg-card !border-border [&>button]:!bg-card [&>button]:!border-border [&>button]:!text-foreground" />
        <MiniMap
          nodeColor={(node) => {
            const score = node.data?.score as MigrationScore | undefined;
            if (!score) return "#475569";
            switch (score.category) {
              case MigrationCategory.MIGRATE_NOW:
                return "#f43f5e";
              case MigrationCategory.HYBRIDIZE_FIRST:
                return "#f59e0b";
              case MigrationCategory.MONITOR:
                return "#10b981";
              case MigrationCategory.BLOCKED:
                return "#6b7280";
              default:
                return "#475569";
            }
          }}
          className="!bg-card !border-border"
          maskColor="rgba(2, 6, 23, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
