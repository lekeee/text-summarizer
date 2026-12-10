import { formatDecimal } from "@/lib/format";
import type { EvaluationMetric, MethodId, MetricId } from "@/types/evaluation";

const PERCENT_METRICS: MetricId[] = ["coverage", "novel_bigrams", "length_ratio"];

export const SIGNIFICANCE_LEVEL = 0.05;

export function methodColor(method: MethodId): string {
  return `var(--color-method-${method})`;
}

export function formatMetric(metric: MetricId, value: number): string {
  if (metric === "elapsed_ms") {
    return value < 1000 ? `${formatDecimal(value, value < 10 ? 1 : 0)} ms` : `${formatDecimal(value / 1000, 1)} s`;
  }
  if (PERCENT_METRICS.includes(metric)) {
    return `${formatDecimal(value * 100, 0)}%`;
  }
  return formatDecimal(value, 3);
}

export function formatP(value: number): string {
  return value < 0.001 ? "< 0,001" : formatDecimal(value, 3);
}

export function directionHint(metric: EvaluationMetric): string {
  if (metric.higher_is_better === null) return "informativno";
  return metric.higher_is_better ? "više je bolje" : "manje je bolje";
}

export function bestMethod(
  metric: EvaluationMetric,
  values: Partial<Record<MethodId, number>>,
): MethodId | undefined {
  if (metric.higher_is_better === null) return undefined;
  const entries = Object.entries(values) as [MethodId, number][];
  const sign = metric.higher_is_better ? 1 : -1;
  return entries.reduce<[MethodId, number] | undefined>(
    (best, entry) => (!best || sign * entry[1] > sign * best[1] ? entry : best),
    undefined,
  )?.[0];
}
