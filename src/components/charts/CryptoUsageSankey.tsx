"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { CryptoAsset } from "@/lib/models/asset";
import { PRIMITIVE_DATABASE } from "@/lib/utils/crypto-primitives";
import { QuantumVulnerability } from "@/lib/models/enums";
import type { CryptoPrimitive } from "@/lib/models/enums";

interface CryptoUsageSankeyProps {
  assets: CryptoAsset[];
}

const vulnColors: Record<QuantumVulnerability, string> = {
  [QuantumVulnerability.CRITICAL]: "#f43f5e",
  [QuantumVulnerability.WEAKENED]: "#f59e0b",
  [QuantumVulnerability.SAFE]: "#10b981",
};

export function CryptoUsageSankey({ assets }: CryptoUsageSankeyProps) {
  const data = useMemo(() => {
    const counts: Record<string, { count: number; vuln: QuantumVulnerability }> = {};
    for (const asset of assets) {
      for (const p of asset.cryptoPrimitives) {
        if (!counts[p]) {
          const info = PRIMITIVE_DATABASE[p as CryptoPrimitive];
          counts[p] = {
            count: 0,
            vuln: info?.vulnerability ?? QuantumVulnerability.SAFE,
          };
        }
        counts[p].count++;
      }
    }
    return Object.entries(counts)
      .map(([name, { count, vuln }]) => ({ name, count, vuln }))
      .sort((a, b) => b.count - a.count);
  }, [assets]);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ left: 80 }}>
        <XAxis type="number" stroke="#475569" fontSize={10} />
        <YAxis
          dataKey="name"
          type="category"
          stroke="#475569"
          fontSize={10}
          width={75}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "8px",
            fontSize: "11px",
          }}
          formatter={(value: number) => [`${value} assets`, "Usage"]}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={vulnColors[entry.vuln]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
