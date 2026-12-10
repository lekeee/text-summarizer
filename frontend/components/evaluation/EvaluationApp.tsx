"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import StatTile from "@/components/result/StatTile";
import Alert from "@/components/ui/Alert";
import { getEvaluation, messageOf } from "@/lib/api";
import { bestMethod, formatMetric } from "@/lib/evaluation";
import type { EvaluationReport, MetricId } from "@/types/evaluation";
import DocumentExplorer from "./DocumentExplorer";
import MetricBars from "./MetricBars";
import MetricsTable from "./MetricsTable";
import RatioChart from "./RatioChart";
import SignificanceTable from "./SignificanceTable";

function leader(report: EvaluationReport, metricId: MetricId, label: string) {
  const metric = report.metrics.find((item) => item.id === metricId)!;
  const methods = report.methods.filter((method) => method.kind !== "baseline");
  const best = bestMethod(metric, Object.fromEntries(methods.map((m) => [m.id, report.averages[m.id][metricId]])))!;
  return {
    label,
    value: report.methods.find((method) => method.id === best)!.name,
    hint: `${formatMetric(metricId, report.averages[best][metricId])}, bez baseline metoda`,
  };
}

export default function EvaluationApp() {
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getEvaluation()
      .then((data) => active && setReport(data))
      .catch((reason) => active && setError(messageOf(reason)));
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt(attempt + 1);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 pt-4 pb-16 sm:px-6">
        <div className="flex max-w-[760px] flex-col gap-2 pt-2">
          <h1 className="text-[clamp(26px,3.5vw,34px)] font-bold tracking-tight">Evaluacija metoda</h1>
          <p className="text-base leading-relaxed text-gray-600">
            Svaka metoda je sažela isti skup tekstova sa srpske Vikipedije i iz novinskih članaka, a sažeci su
            upoređeni sa referentnim sažecima koje je napisao čovek. Lead-k i Random su osnovne (baseline) metode
            za poređenje.
          </p>
        </div>

        {error && <Alert message={error} actionLabel="Pokušaj ponovo" onAction={retry} />}

        {!report && !error && (
          <div className="flex flex-col gap-4" aria-busy="true" aria-label="Učitavanje evaluacije">
            <div className="skeleton h-24" />
            <div className="skeleton h-72" />
          </div>
        )}

        {report && (
          <div className="flex animate-fade-up flex-col gap-6">
            <div className="flex flex-wrap gap-4">
              <StatTile
                label="Skup podataka"
                value={`${report.documents.length} tekstova`}
                hint={`${report.documents.reduce((sum, document) => sum + document.words, 0)} reči ukupno`}
              />
              <StatTile
                label="Dužina sažetka"
                value={`${report.reference_ratio}%`}
                hint={`LLM model: ${report.llm_model}`}
              />
              <StatTile {...leader(report, "rouge1", "Najviši ROUGE-1")} />
              <StatTile {...leader(report, "redundancy", "Najmanja redundansa")} />
            </div>

            <MetricsTable report={report} />

            <div className="flex flex-wrap gap-6">
              <MetricBars report={report} />
              <RatioChart report={report} />
            </div>

            <SignificanceTable report={report} />
            <DocumentExplorer report={report} />
          </div>
        )}
      </main>
    </div>
  );
}
