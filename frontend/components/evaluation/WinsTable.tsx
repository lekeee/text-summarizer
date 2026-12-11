"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import type { EvaluationReport, MetricId, PairComparison } from "@/types/evaluation";
import MetricTabs from "./MetricTabs";

const OPTIONS: MetricId[] = ["rouge1", "rouge2", "rougeL", "redundancy", "coverage"];

export default function WinsTable({ report }: { report: EvaluationReport }) {
  const [metricId, setMetricId] = useState<MetricId>("rouge1");
  const metrics = OPTIONS.map((id) => report.metrics.find((metric) => metric.id === id)!);
  const pairs = report.pairs.filter((pair) => pair.metric === metricId);
  const nameOf = (id: string) => report.methods.find((method) => method.id === id)?.name ?? id;
  const total = report.documents.length;

  function verdict(pair: PairComparison) {
    if (pair.wins === pair.losses) return { text: "podjednako", strong: false };
    const winner = pair.wins > pair.losses ? pair.first : pair.second;
    const count = Math.max(pair.wins, pair.losses);
    return { text: `${nameOf(winner)} na ${count}/${total}`, strong: count >= total * 0.75 };
  }

  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Poređenje po tekstovima</h2>
          <span className="text-sm text-gray-600">
            Za svaki par metoda prebrojano je na koliko tekstova je prva metoda bolja, lošija ili jednaka drugoj.
            Zeleno su označeni parovi u kojima je jedna metoda bolja na bar tri četvrtine tekstova.
          </span>
        </div>
        <MetricTabs metrics={metrics} value={metricId} onChange={setMetricId} label="Metrika za poređenje" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-600">
              <th className="py-2.5 pr-4 font-medium">Poređenje</th>
              <th className="px-3 py-2.5 text-right font-medium">Prva bolja</th>
              <th className="px-3 py-2.5 text-right font-medium">Druga bolja</th>
              <th className="px-3 py-2.5 text-right font-medium">Isto</th>
              <th className="py-2.5 pl-3 text-right font-medium">Češće bolja</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair) => {
              const result = verdict(pair);
              return (
                <tr key={`${pair.first}-${pair.second}`} className="border-b border-gray-100 last:border-0">
                  <td className="py-3 pr-4">
                    <span className="font-medium">{nameOf(pair.first)}</span>
                    <span className="text-gray-500"> vs </span>
                    <span className="font-medium">{nameOf(pair.second)}</span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{pair.wins}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{pair.losses}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{pair.ties}</td>
                  <td className="py-3 pl-3 text-right">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
                        result.strong ? "bg-success-50 text-success-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {result.text}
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
