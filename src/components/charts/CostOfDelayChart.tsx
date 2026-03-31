"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useMemo } from "react";
import { computeCostOfDelay } from "@/lib/engine/cost-of-delay";
import type { CryptoAsset } from "@/lib/models/asset";
import { formatCurrency } from "@/lib/utils";

interface CostOfDelayChartProps {
  assets: CryptoAsset[];
}

export function CostOfDelayChart({ assets }: CostOfDelayChartProps) {
  const data = useMemo(() => {
    const points = computeCostOfDelay(assets, 36);
    // Sample every 3 months
    return points.filter((_, i) => i % 3 === 0 || i === points.length - 1);
  }, [assets]);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis
          dataKey="label"
          stroke="#475569"
          fontSize={10}
          interval={1}
        />
        <YAxis
          stroke="#475569"
          fontSize={10}
          tickFormatter={(v) => formatCurrency(v)}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "8px",
            fontSize: "11px",
          }}
          formatter={(value: number) => [formatCurrency(value), "Cumulative Risk"]}
        />
        <Area
          type="monotone"
          dataKey="cumulativeRiskUsd"
          stroke="#f43f5e"
          strokeWidth={2}
          fill="url(#costGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
