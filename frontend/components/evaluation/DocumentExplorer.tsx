"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { formatMetric, methodColor } from "@/lib/evaluation";
import type { EvaluationReport, MethodId, MetricId } from "@/types/evaluation";

const SCORE_METRICS: MetricId[] = ["rouge1", "rouge2", "redundancy", "coverage"];

export default function DocumentExplorer({ report }: { report: EvaluationReport }) {
  const [documentId, setDocumentId] = useState(report.documents[0].id);
  const [methodId, setMethodId] = useState<MethodId>("submodular");
  const [showOriginal, setShowOriginal] = useState(false);

  const document = report.documents.find((item) => item.id === documentId)!;
  const scores = document.scores[methodId];
  const metricName = (id: MetricId) => report.metrics.find((metric) => metric.id === id)?.name ?? id;

  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Pregled po tekstu</h2>
          <span className="text-sm text-gray-600">
            Uporedite referentni sažetak sa sažetkom svake metode za izabrani tekst.
          </span>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tekst">
          {report.documents.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === documentId}
              onClick={() => setDocumentId(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                item.id === documentId
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-gray-200 text-gray-700 hover:border-gray-300"
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-5">
        <section className="flex min-w-0 flex-[1_1_380px] flex-col gap-3 rounded-2xl bg-gray-50 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Referentni sažetak</h3>
            <span className="text-xs text-gray-500">napisao čovek</span>
          </div>
          <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-800">{document.reference}</p>
        </section>

        <section className="flex min-w-0 flex-[1_1_380px] flex-col gap-3 rounded-2xl border border-gray-200 p-5">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Metoda">
            {report.methods.map((method) => (
              <button
                key={method.id}
                type="button"
                role="tab"
                aria-selected={method.id === methodId}
                onClick={() => setMethodId(method.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                  method.id === methodId ? "bg-gray-900 text-surface" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span className="size-2 rounded-full" style={{ background: methodColor(method.id) }} />
                {method.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {SCORE_METRICS.map((metric) => (
              <span key={metric} className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700">
                {metricName(metric)} <strong className="tabular-nums">{formatMetric(metric, scores[metric])}</strong>
              </span>
            ))}
          </div>

          <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-800">
            {document.summaries[methodId]}
          </p>
        </section>
      </div>

      <div className="flex flex-col gap-3">
        <Button size="sm" className="self-start" onClick={() => setShowOriginal(!showOriginal)}>
          {showOriginal ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {showOriginal ? "Sakrij original" : `Prikaži original (${document.words} reči)`}
        </Button>
        {showOriginal && (
          <p className="rounded-2xl bg-gray-50 p-5 text-sm leading-relaxed whitespace-pre-line text-gray-700">
            {document.text}
          </p>
        )}
      </div>
    </Card>
  );
}
