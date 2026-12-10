import Card from "@/components/ui/Card";
import { bestMethod, directionHint, formatMetric } from "@/lib/evaluation";
import type { EvaluationReport, MetricId } from "@/types/evaluation";
import MethodLabel from "./MethodLabel";

const COLUMNS: MetricId[] = ["rouge1", "rouge2", "rougeL", "redundancy", "coverage", "novel_bigrams", "elapsed_ms"];

export default function MetricsTable({ report }: { report: EvaluationReport }) {
  const metrics = COLUMNS.map((id) => report.metrics.find((metric) => metric.id === id)!);
  const best = Object.fromEntries(
    metrics.map((metric) => [
      metric.id,
      bestMethod(metric, Object.fromEntries(report.methods.map((m) => [m.id, report.averages[m.id][metric.id]]))),
    ]),
  );

  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold">Prosečni rezultati</h2>
        <span className="text-sm text-gray-600">
          Prosek za {report.documents.length} tekstova pri dužini sažetka od {report.reference_ratio}%. Istaknuta je
          najbolja vrednost u svakoj koloni.
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-600">
              <th className="py-2.5 pr-4 font-medium">Metoda</th>
              {metrics.map((metric) => (
                <th key={metric.id} className="px-3 py-2.5 text-right font-medium" title={metric.description}>
                  <span className="flex flex-col items-end">
                    {metric.name}
                    <span className="text-[11px] font-normal text-gray-500">{directionHint(metric)}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {report.methods.map((method) => (
              <tr key={method.id} className="border-b border-gray-100 last:border-0">
                <td className="py-3 pr-4">
                  <MethodLabel method={method} />
                </td>
                {metrics.map((metric) => {
                  const isBest = best[metric.id] === method.id;
                  return (
                    <td key={metric.id} className="px-3 py-3 text-right tabular-nums">
                      <span
                        className={isBest ? "rounded-md bg-success-50 px-1.5 py-0.5 font-semibold text-success-700" : ""}
                      >
                        {formatMetric(metric.id, report.averages[method.id][metric.id])}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
