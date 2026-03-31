"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";
import type { MigrationScore } from "@/lib/models/score";
import type { CryptoAsset } from "@/lib/models/asset";
import { AssetCategory, CATEGORY_LABELS, MigrationCategory } from "@/lib/models/enums";

interface MigrationProgressProps {
  assets: CryptoAsset[];
  scores: MigrationScore[];
}

export function MigrationProgress({ assets, scores }: MigrationProgressProps) {
  const data = useMemo(() => {
    const scoreMap = new Map(scores.map((s) => [s.assetId, s]));
    const categories = [...new Set(assets.map((a) => a.category))];

    return categories.map((cat) => {
      const catAssets = assets.filter((a) => a.category === cat);
      const counts = {
        name: CATEGORY_LABELS[cat as AssetCategory] || cat,
        "Migrate Now": 0,
        Hybridize: 0,
        Monitor: 0,
        Blocked: 0,
      };
      for (const a of catAssets) {
        const s = scoreMap.get(a.id);
        if (!s) continue;
        switch (s.category) {
          case MigrationCategory.MIGRATE_NOW:
            counts["Migrate Now"]++;
            break;
          case MigrationCategory.HYBRIDIZE_FIRST:
            counts["Hybridize"]++;
            break;
          case MigrationCategory.MONITOR:
            counts["Monitor"]++;
            break;
          case MigrationCategory.BLOCKED:
            counts["Blocked"]++;
            break;
        }
      }
      return counts;
    });
  }, [assets, scores]);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ left: 120 }}>
        <XAxis type="number" stroke="#475569" fontSize={10} />
        <YAxis
          dataKey="name"
          type="category"
          stroke="#475569"
          fontSize={10}
          width={110}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "8px",
            fontSize: "11px",
          }}
        />
        <Legend wrapperStyle={{ fontSize: "11px" }} />
        <Bar dataKey="Migrate Now" stackId="a" fill="#f43f5e" radius={0} />
        <Bar dataKey="Hybridize" stackId="a" fill="#f59e0b" radius={0} />
        <Bar dataKey="Monitor" stackId="a" fill="#10b981" radius={0} />
        <Bar dataKey="Blocked" stackId="a" fill="#6b7280" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
