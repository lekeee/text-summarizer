"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import { directionHint, formatMetric, methodColor } from "@/lib/evaluation";
import type { EvaluationReport, MetricId } from "@/types/evaluation";
import MethodLabel from "./MethodLabel";
import MetricTabs from "./MetricTabs";

const OPTIONS: MetricId[] = ["redundancy", "coverage", "novel_bigrams", "length_ratio"];
const WIDTH = 520;
const HEIGHT = 240;
const PADDING = { top: 14, right: 20, bottom: 32, left: 52 };
const TICKS = 4;

export default function RatioChart({ report }: { report: EvaluationReport }) {
  const [metricId, setMetricId] = useState<MetricId>("redundancy");
  const metrics = OPTIONS.map((id) => report.metrics.find((metric) => metric.id === id)!);
  const metric = metrics.find((item) => item.id === metricId)!;

  const series = report.methods.map((method) => ({
    method,
    points: report.ratios.map((ratio) => report.by_ratio[method.id][String(ratio)][metricId] ?? 0),
  }));
  const maximum = Math.max(...series.flatMap((line) => line.points)) * 1.1 || 1;

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const x = (index: number) => PADDING.left + (plotWidth * index) / (report.ratios.length - 1);
  const y = (value: number) => PADDING.top + plotHeight * (1 - value / maximum);

  return (
    <Card className="flex flex-[1_1_420px] flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Uticaj dužine sažetka</h2>
          <span className="text-sm text-gray-600">
            {metric.description} ({directionHint(metric)}) za sažetke od{" "}
            {report.ratios.map((ratio) => `${ratio}%`).join(", ")}.
          </span>
        </div>
        <MetricTabs metrics={metrics} value={metricId} onChange={setMetricId} label="Metrika za linijski grafikon" />
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        role="img"
        aria-label={`${metric.name} u zavisnosti od dužine sažetka`}
      >
        {Array.from({ length: TICKS + 1 }, (_, tick) => {
          const value = (maximum * tick) / TICKS;
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y(value)}
                y2={y(value)}
                stroke="var(--color-gray-200)"
                strokeDasharray={tick ? "3 4" : undefined}
              />
              <text
                x={PADDING.left - 8}
                y={y(value)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-gray-500 text-[11px]"
              >
                {formatMetric(metricId, value)}
              </text>
            </g>
          );
        })}

        {report.ratios.map((ratio, index) => (
          <text key={ratio} x={x(index)} y={HEIGHT - 10} textAnchor="middle" className="fill-gray-600 text-[12px]">
            {ratio}%
          </text>
        ))}

        {series.map(({ method, points }) => (
          <g key={method.id}>
            <polyline
              fill="none"
              stroke={methodColor(method.id)}
              strokeWidth={2.5}
              strokeLinejoin="round"
              points={points.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
            />
            {points.map((value, index) => (
              <circle
                key={index}
                cx={x(index)}
                cy={y(value)}
                r={4}
                fill="var(--color-surface)"
                stroke={methodColor(method.id)}
                strokeWidth={2}
              >
                <title>{`${method.name}, ${report.ratios[index]}%: ${formatMetric(metricId, value)}`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
        {report.methods.map((method) => (
          <MethodLabel key={method.id} method={method} />
        ))}
      </div>
    </Card>
  );
}
