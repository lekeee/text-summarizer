"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import { directionHint, formatMetric, methodColor } from "@/lib/evaluation";
import type { EvaluationReport, MetricId } from "@/types/evaluation";
import MethodLabel from "./MethodLabel";
import MetricTabs from "./MetricTabs";

const OPTIONS: MetricId[] = ["rouge1", "rouge2", "rougeL", "redundancy", "coverage"];

export default function MetricBars({ report }: { report: EvaluationReport }) {
  const [metricId, setMetricId] = useState<MetricId>("rouge1");
  const metrics = OPTIONS.map((id) => report.metrics.find((metric) => metric.id === id)!);
  const metric = metrics.find((item) => item.id === metricId)!;
  const values = report.methods.map((method) => report.averages[method.id][metricId]);
  const maximum = Math.max(...values) || 1;

  return (
    <Card className="flex flex-[1_1_420px] flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Poređenje metoda</h2>
          <span className="text-sm text-gray-600">
            {metric.description} ({directionHint(metric)})
          </span>
        </div>
        <MetricTabs metrics={metrics} value={metricId} onChange={setMetricId} label="Metrika za grafikon" />
      </div>

      <div className="flex flex-col gap-3.5" role="list">
        {report.methods.map((method, index) => (
          <div key={method.id} role="listitem" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <MethodLabel method={method} />
              <span className="font-semibold tabular-nums">{formatMetric(metricId, values[index])}</span>
            </div>
            <div className="h-2.5 rounded-full bg-gray-100">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${(values[index] / maximum) * 100}%`, background: methodColor(method.id) }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
