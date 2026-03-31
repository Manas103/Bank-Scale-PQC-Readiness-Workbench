"use client";

import { use } from "react";
import { useInventoryStore } from "@/lib/store/inventory-store";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import {
  CATEGORY_LABELS,
  MIGRATION_LABELS,
  MIGRATION_COLORS,
  VULNERABILITY_COLORS,
} from "@/lib/models/enums";
import type { AssetCategory, QuantumVulnerability, MigrationCategory } from "@/lib/models/enums";
import { PRIMITIVE_DATABASE } from "@/lib/utils/crypto-primitives";
import type { CryptoPrimitive } from "@/lib/models/enums";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

export default function AssetDetailPage({
  params,
}: {
  params: Promise<{ assetId: string }>;
}) {
  const { assetId } = use(params);
  const asset = useInventoryStore((s) => s.getAssetById(assetId));
  const vendor = useInventoryStore((s) =>
    asset?.vendorId ? s.getVendorById(asset.vendorId) : undefined
  );
  const depsOf = useInventoryStore((s) => s.getDependenciesOf(assetId));
  const dependents = useInventoryStore((s) => s.getDependentsOf(assetId));
  const score = useRoadmapStore((s) => s.getScoreForAsset(assetId));
  const getAsset = useInventoryStore((s) => s.getAssetById);

  if (!asset) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Asset not found: {assetId}</p>
      </div>
    );
  }

  const factors = score
    ? [
        { label: "Quantum Exposure", value: score.quantumExposure },
        { label: "Data Longevity Risk", value: score.dataLongevityRisk },
        { label: "Blast Radius", value: score.blastRadius },
        { label: "Operational Criticality", value: score.operationalCriticality },
        { label: "Regulatory Sensitivity", value: score.regulatorySensitivity },
        { label: "Customer Trust Impact", value: score.customerTrustImpact },
        { label: "Migration Complexity", value: score.migrationComplexity },
        { label: "Vendor Lock-in", value: score.vendorLockIn },
      ]
    : [];

  return (
    <div className="space-y-6">
      <Link
        href="/inventory"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Inventory
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">{asset.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {asset.description}
          </p>
        </div>
        {score && (
          <div className="text-right">
            <div className="text-3xl font-bold tabular-nums text-accent">
              {score.compositeScore.toFixed(1)}
            </div>
            <div
              className={cn(
                "text-sm font-medium",
                MIGRATION_COLORS[score.category as MigrationCategory]
              )}
            >
              {MIGRATION_LABELS[score.category as MigrationCategory]}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Properties */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Properties
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Category</dt>
              <dd>{CATEGORY_LABELS[asset.category as AssetCategory]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Owner</dt>
              <dd>{asset.owner}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Environment</dt>
              <dd className="capitalize">{asset.environment}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Geography</dt>
              <dd>{asset.geography}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Protocol</dt>
              <dd className="font-mono text-xs">{asset.protocol}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Library</dt>
              <dd className="font-mono text-xs">
                {asset.library} {asset.libraryVersion}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Key Size</dt>
              <dd className="font-mono">{asset.keySize} bits</dd>
            </div>
            {asset.certExpiry && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Cert Expiry</dt>
                <dd>{asset.certExpiry}</dd>
              </div>
            )}
            {asset.transactionsPerDay && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Txn/Day</dt>
                <dd className="tabular-nums">
                  {asset.transactionsPerDay.toLocaleString()}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Data Sensitivity</dt>
              <dd className="capitalize">{asset.dataSensitivity}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Data Shelf Life</dt>
              <dd>{asset.dataLongevityYears} years</dd>
            </div>
          </dl>
        </div>

        {/* Crypto & Quantum */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Quantum Risk
          </h3>
          <div className="mb-4">
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                VULNERABILITY_COLORS[
                  asset.quantumVulnerability as QuantumVulnerability
                ],
                asset.quantumVulnerability === "critical"
                  ? "bg-critical/10"
                  : asset.quantumVulnerability === "weakened"
                    ? "bg-vulnerable/10"
                    : "bg-safe/10"
              )}
            >
              {asset.quantumVulnerability.toUpperCase()}
            </span>
          </div>

          <h4 className="mb-2 text-xs font-medium text-muted-foreground">
            Crypto Primitives
          </h4>
          <div className="space-y-2">
            {asset.cryptoPrimitives.map((p) => {
              const info = PRIMITIVE_DATABASE[p as CryptoPrimitive];
              return (
                <div
                  key={p}
                  className="rounded-lg border border-border bg-background p-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium">{p}</span>
                    {info && (
                      <span
                        className={cn(
                          "text-[10px]",
                          VULNERABILITY_COLORS[info.vulnerability]
                        )}
                      >
                        {info.vulnerability}
                      </span>
                    )}
                  </div>
                  {info && (
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {info.quantumAttack}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            <h4 className="mb-1 text-xs font-medium text-muted-foreground">
              PQC Replacement
            </h4>
            <span className="rounded bg-hybrid/10 px-2 py-1 text-xs font-medium text-hybrid">
              {asset.pqcReplacement}
            </span>
          </div>

          {vendor && (
            <div className="mt-4 rounded-lg border border-border bg-background p-3">
              <h4 className="mb-1 text-xs font-medium text-muted-foreground">
                Vendor
              </h4>
              <p className="text-sm font-medium">{vendor.name}</p>
              <p className="text-xs capitalize text-muted-foreground">
                PQC: {vendor.pqcReadiness.replace("_", " ")}
                {vendor.expectedPqcTimeline &&
                  ` (${vendor.expectedPqcTimeline})`}
              </p>
            </div>
          )}
        </div>

        {/* Score Breakdown */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Score Breakdown
          </h3>
          {score ? (
            <div className="space-y-3">
              {factors.map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{f.label}</span>
                    <span className="tabular-nums font-mono">{f.value}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        f.value >= 70
                          ? "bg-critical"
                          : f.value >= 40
                            ? "bg-vulnerable"
                            : "bg-safe"
                      )}
                      style={{ width: `${f.value}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="mt-4 border-t border-border pt-3">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Composite Score</span>
                  <span className="tabular-nums text-accent">
                    {score.compositeScore.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="mt-2 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Business Criticality</span>
                  <span>{asset.businessCriticality}/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Migration Difficulty</span>
                  <span>{asset.migrationDifficulty}/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Regulatory Impact</span>
                  <span>{asset.regulatoryImpact}/10</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Score not computed yet</p>
          )}
        </div>
      </div>

      {/* Dependencies */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Depends On ({depsOf.length})
          </h3>
          {depsOf.length === 0 ? (
            <p className="text-xs text-muted-foreground">No dependencies</p>
          ) : (
            <div className="space-y-2">
              {depsOf.map((d) => {
                const target = getAsset(d.targetId);
                return (
                  <Link
                    key={d.id}
                    href={`/inventory/${d.targetId}`}
                    className="flex items-center justify-between rounded-lg border border-border bg-background p-2 transition-colors hover:bg-muted/30"
                  >
                    <div>
                      <span className="text-xs font-medium">
                        {target?.name ?? d.targetId}
                      </span>
                      <span className="ml-2 text-[10px] text-muted-foreground">
                        {d.type} / {d.strength}
                      </span>
                    </div>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Depended On By ({dependents.length})
          </h3>
          {dependents.length === 0 ? (
            <p className="text-xs text-muted-foreground">No dependents</p>
          ) : (
            <div className="space-y-2">
              {dependents.map((d) => {
                const source = getAsset(d.sourceId);
                return (
                  <Link
                    key={d.id}
                    href={`/inventory/${d.sourceId}`}
                    className="flex items-center justify-between rounded-lg border border-border bg-background p-2 transition-colors hover:bg-muted/30"
                  >
                    <div>
                      <span className="text-xs font-medium">
                        {source?.name ?? d.sourceId}
                      </span>
                      <span className="ml-2 text-[10px] text-muted-foreground">
                        {d.type} / {d.strength}
                      </span>
                    </div>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
