export type MetricId =
  | "rouge1"
  | "rouge2"
  | "rougeL"
  | "redundancy"
  | "coverage"
  | "novel_bigrams"
  | "length_ratio"
  | "elapsed_ms";

export type MethodId = "lead" | "random" | "textrank" | "submodular" | "llm";

export interface EvaluationMethod {
  id: MethodId;
  name: string;
  kind: "baseline" | "ekstraktivni" | "apstraktivni";
  description: string;
}

export interface EvaluationMetric {
  id: MetricId;
  name: string;
  higher_is_better: boolean | null;
  description: string;
}

export type MetricValues = Record<MetricId, number>;

export interface PairTest {
  metric: MetricId;
  first: MethodId;
  second: MethodId;
  p: number;
  p_adjusted: number;
  wins: number;
  losses: number;
  ties: number;
}

export interface EvaluationDocument {
  id: string;
  title: string;
  words: number;
  text: string;
  reference: string;
  summaries: Record<MethodId, string>;
  scores: Record<MethodId, MetricValues>;
}

export interface EvaluationReport {
  reference_ratio: number;
  ratios: number[];
  llm_model: string;
  methods: EvaluationMethod[];
  metrics: EvaluationMetric[];
  averages: Record<MethodId, MetricValues>;
  by_ratio: Record<MethodId, Record<string, Partial<MetricValues>>>;
  friedman: Partial<Record<MetricId, { statistic: number; p: number }>>;
  pairs: PairTest[];
  documents: EvaluationDocument[];
}
