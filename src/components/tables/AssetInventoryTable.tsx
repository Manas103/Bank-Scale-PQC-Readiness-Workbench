"use client";

import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import type { CryptoAsset } from "@/lib/models/asset";
import { CATEGORY_LABELS, VULNERABILITY_COLORS } from "@/lib/models/enums";
import type { QuantumVulnerability, AssetCategory } from "@/lib/models/enums";
import { useRoadmapStore } from "@/lib/store/roadmap-store";
import { MIGRATION_LABELS, MIGRATION_COLORS } from "@/lib/models/enums";
import type { MigrationCategory } from "@/lib/models/enums";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface AssetInventoryTableProps {
  assets: CryptoAsset[];
}

export function AssetInventoryTable({ assets }: AssetInventoryTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const scores = useRoadmapStore((s) => s.scores);
  const scoreMap = useMemo(
    () => new Map(scores.map((s) => [s.assetId, s])),
    [scores]
  );

  const columns: ColumnDef<CryptoAsset>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Asset Name",
        cell: ({ row }) => (
          <Link
            href={`/inventory/${row.original.id}`}
            className="font-medium text-accent hover:underline"
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) =>
          CATEGORY_LABELS[row.original.category as AssetCategory] ||
          row.original.category,
        filterFn: "equals",
      },
      {
        accessorKey: "cryptoPrimitives",
        header: "Crypto Primitives",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.cryptoPrimitives.slice(0, 2).map((p) => (
              <span
                key={p}
                className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono"
              >
                {p}
              </span>
            ))}
            {row.original.cryptoPrimitives.length > 2 && (
              <span className="text-[10px] text-muted-foreground">
                +{row.original.cryptoPrimitives.length - 2}
              </span>
            )}
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "quantumVulnerability",
        header: "Quantum Risk",
        cell: ({ row }) => {
          const v = row.original.quantumVulnerability as QuantumVulnerability;
          return (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium",
                VULNERABILITY_COLORS[v],
                v === "critical"
                  ? "bg-critical/10"
                  : v === "weakened"
                    ? "bg-vulnerable/10"
                    : "bg-safe/10"
              )}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </span>
          );
        },
        filterFn: "equals",
      },
      {
        id: "score",
        header: "Score",
        accessorFn: (row) => scoreMap.get(row.id)?.compositeScore ?? 0,
        cell: ({ row }) => {
          const score = scoreMap.get(row.original.id);
          if (!score) return "-";
          return (
            <span className="tabular-nums font-mono text-sm">
              {score.compositeScore.toFixed(1)}
            </span>
          );
        },
      },
      {
        id: "migrationCategory",
        header: "Migration Status",
        accessorFn: (row) => scoreMap.get(row.id)?.category ?? "",
        cell: ({ row }) => {
          const score = scoreMap.get(row.original.id);
          if (!score) return "-";
          const cat = score.category as MigrationCategory;
          return (
            <span className={cn("text-xs font-medium", MIGRATION_COLORS[cat])}>
              {MIGRATION_LABELS[cat]}
            </span>
          );
        },
        filterFn: "equals",
      },
      {
        accessorKey: "businessCriticality",
        header: "Criticality",
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-16 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-accent"
                style={{
                  width: `${row.original.businessCriticality * 10}%`,
                }}
              />
            </div>
            <span className="text-xs tabular-nums text-muted-foreground">
              {row.original.businessCriticality}/10
            </span>
          </div>
        ),
      },
      {
        accessorKey: "geography",
        header: "Geography",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.geography}
          </span>
        ),
      },
    ],
    [scoreMap]
  );

  const table = useReactTable({
    data: assets,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
  });

  const categories = useMemo(
    () => [...new Set(assets.map((a) => a.category))].sort(),
    [assets]
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search assets..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <select
          value={
            (table.getColumn("category")?.getFilterValue() as string) ?? ""
          }
          onChange={(e) =>
            table
              .getColumn("category")
              ?.setFilterValue(e.target.value || undefined)
          }
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c as AssetCategory] || c}
            </option>
          ))}
        </select>
        <select
          value={
            (table
              .getColumn("quantumVulnerability")
              ?.getFilterValue() as string) ?? ""
          }
          onChange={(e) =>
            table
              .getColumn("quantumVulnerability")
              ?.setFilterValue(e.target.value || undefined)
          }
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="">All Risk Levels</option>
          <option value="critical">Critical</option>
          <option value="weakened">Weakened</option>
          <option value="safe">Safe</option>
        </select>
        <span className="ml-auto text-xs text-muted-foreground">
          {table.getFilteredRowModel().rows.length} of {assets.length} assets
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border bg-muted/50">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="cursor-pointer px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getIsSorted() === "asc"
                        ? " \u2191"
                        : header.column.getIsSorted() === "desc"
                          ? " \u2193"
                          : ""}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border transition-colors hover:bg-muted/30"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            Next
          </button>
        </div>
        <span className="text-xs text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </span>
      </div>
    </div>
  );
}
