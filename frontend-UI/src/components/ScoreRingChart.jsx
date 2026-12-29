import { useEffect, useState } from "react";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { RingCenter } from "@/components/charts/ring-center";
import {
  Legend,
  LegendItem as LegendItemComponent,
  LegendMarker,
  LegendLabel,
  LegendValue,
  LegendProgress,
} from "@/components/charts/legend";

const CATEGORY_COLORS = [
  "#3b82f6", // Blue   - Content & relevance
  "#10b981", // Green  - Structure & completeness
  "#f59e0b", // Amber  - Language quality
  "#8b5cf6", // Purple - ATS readability
  "#ec4899", // Pink   - Achievements & impact
  "#06b6d4", // Cyan   - Presentation consistency
];

export default function ScoreRingChart({ categoryScores = [], overallScore }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [chartSize, setChartSize] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 480 ? 220 : 290
  );

  useEffect(() => {
    const onResize = () => setChartSize(window.innerWidth < 480 ? 220 : 290);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const data = categoryScores.map((cat, index) => ({
    label: cat.category,
    value: cat.score_or_null ?? 0,
    maxValue: 100,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));

  if (!data.length) return null;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
      <RingChart
        data={data}
        size={chartSize}
        hoveredIndex={hoveredIndex}
        onHoverChange={setHoveredIndex}
      >
        {data.map((item, index) => (
          <Ring index={index} key={item.label} />
        ))}
        <RingCenter
          defaultLabel="Readiness"
          defaultValue={overallScore !== null ? `${overallScore}/100` : "N/A"}
        />
      </RingChart>

      <Legend
        items={data}
        hoveredIndex={hoveredIndex}
        onHoverChange={setHoveredIndex}
        title="Category Breakdown"
        className="w-full max-w-sm"
      >
        <LegendItemComponent className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3">
          <LegendMarker />
          <LegendLabel />
          <LegendValue />
          <div className="col-span-full">
            <LegendProgress />
          </div>
        </LegendItemComponent>
      </Legend>
    </div>
  );
}