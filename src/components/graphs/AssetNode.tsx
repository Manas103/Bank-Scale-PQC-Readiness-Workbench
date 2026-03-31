"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { CryptoAsset } from "@/lib/models/asset";
import type { MigrationScore } from "@/lib/models/score";
import { MigrationCategory, AssetCategory } from "@/lib/models/enums";
import {
  CreditCard,
  Monitor,
  Smartphone,
  Lock,
  Shield,
  Key,
  Globe,
  Server,
  Network,
  Database,
  FileSignature,
  Code,
  Mail,
  Building,
  HardDrive,
} from "lucide-react";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, typeof CreditCard> = {
  [AssetCategory.PAYMENT_GATEWAY]: CreditCard,
  [AssetCategory.ATM_NETWORK]: Monitor,
  [AssetCategory.MOBILE_BANKING_API]: Smartphone,
  [AssetCategory.INTERNAL_TLS]: Lock,
  [AssetCategory.HSM]: Shield,
  [AssetCategory.AUTH_FLOW]: Key,
  [AssetCategory.CARD_ROUTING]: CreditCard,
  [AssetCategory.VENDOR_SAAS]: Globe,
  [AssetCategory.INTERBANK_MESSAGING]: Network,
  [AssetCategory.CORE_BANKING]: Building,
  [AssetCategory.CERTIFICATE_PKI]: FileSignature,
  [AssetCategory.KEY_MANAGEMENT]: Key,
  [AssetCategory.DATABASE_ENCRYPTION]: Database,
  [AssetCategory.EMAIL_SIGNING]: Mail,
  [AssetCategory.CODE_SIGNING]: Code,
};

const categoryColors: Record<MigrationCategory, string> = {
  [MigrationCategory.MIGRATE_NOW]: "border-critical",
  [MigrationCategory.HYBRIDIZE_FIRST]: "border-vulnerable",
  [MigrationCategory.MONITOR]: "border-safe",
  [MigrationCategory.BLOCKED]: "border-blocked",
};

const categoryBg: Record<MigrationCategory, string> = {
  [MigrationCategory.MIGRATE_NOW]: "bg-critical/5",
  [MigrationCategory.HYBRIDIZE_FIRST]: "bg-vulnerable/5",
  [MigrationCategory.MONITOR]: "bg-safe/5",
  [MigrationCategory.BLOCKED]: "bg-muted",
};

type AssetNodeData = {
  asset: CryptoAsset;
  score?: MigrationScore;
  highlighted?: boolean;
};

function AssetNodeComponent({ data }: NodeProps) {
  const { asset, score, highlighted } = data as unknown as AssetNodeData;
  const Icon = categoryIcons[asset.category] || Server;
  const category = score?.category ?? MigrationCategory.MONITOR;

  return (
    <div
      className={cn(
        "rounded-lg border-2 px-3 py-2 shadow-lg transition-all",
        categoryColors[category],
        categoryBg[category],
        highlighted && "ring-2 ring-accent ring-offset-2 ring-offset-background"
      )}
      style={{ minWidth: 140 }}
    >
      <Handle type="target" position={Position.Top} className="!bg-accent" />
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="truncate text-xs font-medium text-foreground">
          {asset.name.length > 20
            ? asset.name.substring(0, 20) + "..."
            : asset.name}
        </span>
      </div>
      {score && (
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">
            {asset.cryptoPrimitives[0]}
          </span>
          <span className="text-[10px] font-mono font-bold tabular-nums text-foreground">
            {score.compositeScore.toFixed(0)}
          </span>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-accent" />
    </div>
  );
}

export const AssetNode = memo(AssetNodeComponent);
