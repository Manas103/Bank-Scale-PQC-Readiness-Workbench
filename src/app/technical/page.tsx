"use client";

import { useMemo } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { DependencyGraph } from "@/components/graphs/DependencyGraph";
import { PRIMITIVE_DATABASE } from "@/lib/utils/crypto-primitives";
import {
  QuantumVulnerability,
  VULNERABILITY_COLORS,
  CATEGORY_LABELS,
} from "@/lib/models/enums";
import type { CryptoPrimitive, AssetCategory } from "@/lib/models/enums";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function TechnicalPage() {
  const assets = useInventoryStore((s) => s.assets);
  const deps = useInventoryStore((s) => s.dependencies);
  const vendors = useInventoryStore((s) => s.vendors);
  const scores = useRoadmapStore((s) => s.scores);
  const router = useRouter();

  // Primitive usage grouped
  const primitiveGroups = useMemo(() => {
    const groups: Record<
      string,
      {
        primitive: string;
        count: number;
        vulnerability: QuantumVulnerability;
        replacement: string;
      }
    > = {};
    for (const asset of assets) {
      for (const p of asset.cryptoPrimitives) {
        if (!groups[p]) {
          const info = PRIMITIVE_DATABASE[p as CryptoPrimitive];
          groups[p] = {
            primitive: p,
            count: 0,
            vulnerability: info?.vulnerability ?? QuantumVulnerability.SAFE,
            replacement: info?.replacement ?? "N/A",
          };
        }
        groups[p].count++;
      }
    }
    return Object.values(groups).sort((a, b) => b.count - a.count);
  }, [assets]);

  // Certificate assets
  const certAssets = useMemo(
    () =>
      assets
        .filter((a) => a.certExpiry)
        .sort(
          (a, b) =>
            new Date(a.certExpiry!).getTime() -
            new Date(b.certExpiry!).getTime()
        ),
    [assets]
  );

  // Protocol distribution
  const protocolData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of assets) {
      counts[a.protocol] = (counts[a.protocol] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [assets]);

  // Library distribution
  const libraryData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of assets) {
      const lib = `${a.library} ${a.libraryVersion}`;
      counts[lib] = (counts[lib] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [assets]);

  // Vendor readiness
  const vendorReadiness = useMemo(() => {
    const counts = { committed: 0, roadmap_published: 0, no_plan: 0, unknown: 0 };
    for (const v of vendors) {
      counts[v.pqcReadiness]++;
    }
    return counts;
  }, [vendors]);

  return (
    <div className="space-y-6">
      {/* Dependency Graph */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Full Dependency Graph ({assets.length} nodes, {deps.length} edges)
        </h3>
        <DependencyGraph
          assets={assets}
          dependencies={deps}
          scores={scores}
          onNodeClick={(id) => router.push(`/inventory/${id}`)}
          height="500px"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Vulnerable Primitives */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Cryptographic Primitives
          </h3>
          <div className="space-y-2">
            {primitiveGroups.map((g) => (
              <div
                key={g.primitive}
                className="flex items-center justify-between rounded-lg border border-border bg-background p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-medium">
                    {g.primitive}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      VULNERABILITY_COLORS[g.vulnerability],
                      g.vulnerability === "critical"
                        ? "bg-critical/10"
                        : g.vulnerability === "weakened"
                          ? "bg-vulnerable/10"
                          : "bg-safe/10"
                    )}
                  >
                    {g.vulnerability}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground">
                    {g.replacement}
                  </span>
                  <span className="w-8 text-right font-mono text-sm font-bold tabular-nums">
                    {g.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certificate Inventory */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Certificate Inventory ({certAssets.length} certs)
          </h3>
          <div className="max-h-[400px] space-y-2 overflow-y-auto">
            {certAssets.map((a) => {
              const expiry = new Date(a.certExpiry!);
              const now = new Date();
              const daysUntil = Math.ceil(
                (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
              );
              const isExpiringSoon = daysUntil < 180;
              return (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-background p-2.5"
                >
                  <div>
                    <span className="text-xs font-medium">{a.name}</span>
                    <div className="flex gap-2 text-[10px] text-muted-foreground">
                      <span>{a.cryptoPrimitives[0]}</span>
                      <span>{a.keySize} bits</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        isExpiringSoon ? "text-critical" : "text-muted-foreground"
                      )}
                    >
                      {a.certExpiry}
                    </span>
                    {isExpiringSoon && (
                      <div className="text-[10px] text-critical">
                        {daysUntil}d remaining
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Protocol Distribution */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Protocol Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={protocolData} layout="vertical" margin={{ left: 80 }}>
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
              />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Vendor PQC Readiness */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Vendor PQC Readiness ({vendors.length} vendors)
          </h3>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-safe/10 p-3">
              <p className="text-xl font-bold text-safe">{vendorReadiness.committed}</p>
              <p className="text-[10px] text-muted-foreground">Committed</p>
            </div>
            <div className="rounded-lg bg-vulnerable/10 p-3">
              <p className="text-xl font-bold text-vulnerable">
                {vendorReadiness.roadmap_published}
              </p>
              <p className="text-[10px] text-muted-foreground">Roadmap Published</p>
            </div>
            <div className="rounded-lg bg-critical/10 p-3">
              <p className="text-xl font-bold text-critical">{vendorReadiness.no_plan}</p>
              <p className="text-[10px] text-muted-foreground">No Plan</p>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <p className="text-xl font-bold text-blocked">{vendorReadiness.unknown}</p>
              <p className="text-[10px] text-muted-foreground">Unknown</p>
            </div>
          </div>
          <div className="max-h-[200px] space-y-1.5 overflow-y-auto">
            {vendors
              .sort((a, b) => b.lockInLevel - a.lockInLevel)
              .map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded border border-border bg-background px-3 py-2"
                >
                  <div>
                    <span className="text-xs font-medium">{v.name}</span>
                    <span
                      className={cn(
                        "ml-2 text-[10px]",
                        v.pqcReadiness === "committed"
                          ? "text-safe"
                          : v.pqcReadiness === "roadmap_published"
                            ? "text-vulnerable"
                            : v.pqcReadiness === "no_plan"
                              ? "text-critical"
                              : "text-blocked"
                      )}
                    >
                      {v.pqcReadiness.replace("_", " ")}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    Lock-in: {v.lockInLevel}/10
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Library Distribution */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Library/SDK Distribution
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={libraryData} margin={{ left: 10 }}>
            <XAxis
              dataKey="name"
              stroke="#475569"
              fontSize={9}
              angle={-30}
              textAnchor="end"
              height={60}
            />
            <YAxis stroke="#475569" fontSize={10} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #1e293b",
                borderRadius: "8px",
                fontSize: "11px",
              }}
            />
            <Bar dataKey="count" fill="#22d3ee" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
