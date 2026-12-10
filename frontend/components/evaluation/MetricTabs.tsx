import type { EvaluationMetric, MetricId } from "@/types/evaluation";

interface MetricTabsProps {
  metrics: EvaluationMetric[];
  value: MetricId;
  onChange: (metric: MetricId) => void;
  label: string;
}

export default function MetricTabs({ metrics, value, onChange, label }: MetricTabsProps) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
      {metrics.map((metric) => (
        <button
          key={metric.id}
          type="button"
          role="tab"
          aria-selected={metric.id === value}
          onClick={() => onChange(metric.id)}
          className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
            metric.id === value ? "bg-surface text-gray-900 shadow-tab" : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {metric.name}
        </button>
      ))}
    </div>
  );
}
