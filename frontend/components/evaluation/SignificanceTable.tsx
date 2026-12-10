"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import { formatP, SIGNIFICANCE_LEVEL } from "@/lib/evaluation";
import { formatDecimal } from "@/lib/format";
import type { EvaluationReport, MetricId } from "@/types/evaluation";
import MetricTabs from "./MetricTabs";

const OPTIONS: MetricId[] = ["rouge1", "rouge2", "rougeL", "redundancy", "coverage"];

export default function SignificanceTable({ report }: { report: EvaluationReport }) {
  const [metricId, setMetricId] = useState<MetricId>("rouge1");
  const metrics = OPTIONS.map((id) => report.metrics.find((metric) => metric.id === id)!);
  const pairs = report.pairs.filter((pair) => pair.metric === metricId);
  const friedman = report.friedman[metricId];
  const nameOf = (id: string) => report.methods.find((method) => method.id === id)?.name ?? id;
  const total = report.documents.length;

  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Statistička značajnost</h2>
          <span className="text-sm text-gray-600">
            Wilcoxonov test sa Holmovom korekcijom za parove metoda. Razlika je značajna kada je p manje od{" "}
            {formatDecimal(SIGNIFICANCE_LEVEL, 2)}.
          </span>
        </div>
        <MetricTabs metrics={metrics} value={metricId} onChange={setMetricId} label="Metrika za testove" />
      </div>

      {friedman && (
        <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
          Friedmanov test za sve metode: χ² = {formatDecimal(friedman.statistic, 2)}, p ={" "}
          {formatP(friedman.p)}.{" "}
          {friedman.p < SIGNIFICANCE_LEVEL
            ? "Između metoda postoji značajna razlika."
            : "Razlika između metoda nije značajna."}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-600">
              <th className="py-2.5 pr-4 font-medium">Poređenje</th>
              <th className="px-3 py-2.5 text-right font-medium">Bolja na tekstova</th>
              <th className="px-3 py-2.5 text-right font-medium">p (Holm)</th>
              <th className="py-2.5 pl-3 text-right font-medium">Zaključak</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair) => {
              const significant = pair.p_adjusted < SIGNIFICANCE_LEVEL;
              return (
                <tr key={`${pair.first}-${pair.second}`} className="border-b border-gray-100 last:border-0">
                  <td className="py-3 pr-4">
                    <span className="font-medium">{nameOf(pair.first)}</span>
                    <span className="text-gray-500"> vs </span>
                    <span className="font-medium">{nameOf(pair.second)}</span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {pair.wins} / {total}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatP(pair.p_adjusted)}</td>
                  <td className="py-3 pl-3 text-right">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                        significant ? "bg-success-50 text-success-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {significant ? "značajno" : "nije značajno"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
