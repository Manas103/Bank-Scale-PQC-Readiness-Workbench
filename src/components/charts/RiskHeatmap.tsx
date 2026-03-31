"use client";

import { useMemo, useRef, useEffect } from "react";
import * as d3 from "d3";
import type { CryptoAsset } from "@/lib/models/asset";
import type { ThreatScenario } from "@/lib/models/threat";
import { AssetCategory, CATEGORY_LABELS } from "@/lib/models/enums";

interface RiskHeatmapProps {
  assets: CryptoAsset[];
  scenarios: ThreatScenario[];
}

export function RiskHeatmap({ assets, scenarios }: RiskHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const data = useMemo(() => {
    const categories = [...new Set(assets.map((a) => a.category))];
    const matrix: {
      category: string;
      categoryLabel: string;
      scenarioId: string;
      scenarioName: string;
      score: number;
      count: number;
    }[] = [];

    for (const cat of categories) {
      const catAssets = assets.filter((a) => a.category === cat);

      for (const scenario of scenarios) {
        const affected = catAssets.filter(
          (a) =>
            scenario.targetAssetCategories.includes(a.category) &&
            a.cryptoPrimitives.some((p) =>
              scenario.targetPrimitives.includes(p)
            )
        );

        const avgScore =
          affected.length > 0
            ? affected.reduce((s, a) => s + a.businessCriticality, 0) /
              affected.length
            : 0;

        matrix.push({
          category: cat,
          categoryLabel:
            CATEGORY_LABELS[cat as AssetCategory] || cat,
          scenarioId: scenario.id,
          scenarioName: scenario.shortName,
          score: avgScore * (affected.length / Math.max(catAssets.length, 1)),
          count: affected.length,
        });
      }
    }
    return matrix;
  }, [assets, scenarios]);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const categories = [...new Set(data.map((d) => d.categoryLabel))];
    const scenarioNames = [...new Set(data.map((d) => d.scenarioName))];

    const margin = { top: 80, right: 20, bottom: 20, left: 150 };
    const cellSize = 50;
    const width = margin.left + scenarioNames.length * cellSize + margin.right;
    const height = margin.top + categories.length * cellSize + margin.bottom;

    const svg = d3
      .select(svgRef.current)
      .attr("width", width)
      .attr("height", height);

    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const colorScale = d3
      .scaleSequential(d3.interpolateRdYlGn)
      .domain([10, 0]);

    const x = d3
      .scaleBand()
      .domain(scenarioNames)
      .range([0, scenarioNames.length * cellSize])
      .padding(0.05);

    const y = d3
      .scaleBand()
      .domain(categories)
      .range([0, categories.length * cellSize])
      .padding(0.05);

    // X labels (rotated)
    g.selectAll(".x-label")
      .data(scenarioNames)
      .join("text")
      .attr("class", "x-label")
      .attr("x", (d) => (x(d) ?? 0) + x.bandwidth() / 2)
      .attr("y", -10)
      .attr("text-anchor", "start")
      .attr("transform", (d) => {
        const xPos = (x(d) ?? 0) + x.bandwidth() / 2;
        return `rotate(-45, ${xPos}, -10)`;
      })
      .attr("fill", "#94a3b8")
      .attr("font-size", "10px")
      .text((d) => (d.length > 20 ? d.substring(0, 20) + "..." : d));

    // Y labels
    g.selectAll(".y-label")
      .data(categories)
      .join("text")
      .attr("class", "y-label")
      .attr("x", -8)
      .attr("y", (d) => (y(d) ?? 0) + y.bandwidth() / 2)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .attr("fill", "#94a3b8")
      .attr("font-size", "10px")
      .text((d) => (d.length > 18 ? d.substring(0, 18) + "..." : d));

    // Cells
    g.selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", (d) => x(d.scenarioName) ?? 0)
      .attr("y", (d) => y(d.categoryLabel) ?? 0)
      .attr("width", x.bandwidth())
      .attr("height", y.bandwidth())
      .attr("fill", (d) => (d.score > 0 ? colorScale(d.score) : "#1e293b"))
      .attr("rx", 3)
      .attr("stroke", "#0f172a")
      .attr("stroke-width", 2);

    // Cell text
    g.selectAll(".cell-text")
      .data(data)
      .join("text")
      .attr("class", "cell-text")
      .attr("x", (d) => (x(d.scenarioName) ?? 0) + x.bandwidth() / 2)
      .attr("y", (d) => (y(d.categoryLabel) ?? 0) + y.bandwidth() / 2)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("fill", (d) => (d.score > 5 ? "#fff" : "#94a3b8"))
      .attr("font-size", "9px")
      .attr("font-weight", "600")
      .text((d) => (d.count > 0 ? d.count.toString() : ""));
  }, [data]);

  return (
    <div className="overflow-x-auto">
      <svg ref={svgRef} />
    </div>
  );
}
